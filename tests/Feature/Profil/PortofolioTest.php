<?php

declare(strict_types=1);

namespace Tests\Feature\Profil;

use App\Models\User;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\Portofolio;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Tests\TestCase;

class PortofolioTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
    }

    public function test_freelancer_can_add_portfolio_with_file_and_url(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $profile = FreelancerProfile::create(['user_id' => $user->id]);

        $file = UploadedFile::fake()->create('project-design.pdf', 2048, 'application/pdf');

        $response = $this->actingAs($user)->post(route('portofolio.store'), [
            'judul' => 'Redesign E-Commerce Platform',
            'deskripsi' => 'Mendesain ulang sistem antarmuka pengguna e-commerce dengan Figma dan Next.js.',
            'tautan' => 'https://github.com/jobmate/project',
            'berkas' => $file,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $portofolio = Portofolio::where('freelancer_profile_id', $profile->id)->first();
        $this->assertNotNull($portofolio);
        $this->assertSame('Redesign E-Commerce Platform', $portofolio->judul);
        $this->assertNotNull($portofolio->file_path);
        Storage::disk('local')->assertExists($portofolio->file_path);
    }

    public function test_portfolio_file_exceeding_five_megabytes_is_rejected(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        FreelancerProfile::create(['user_id' => $user->id]);

        $file = UploadedFile::fake()->create('huge-document.pdf', 6000, 'application/pdf'); // 6 MB

        $response = $this->actingAs($user)->post(route('portofolio.store'), [
            'judul' => 'Test Portofolio',
            'berkas' => $file,
        ]);

        $response->assertSessionHasErrors(['berkas']);
    }

    public function test_unsupported_portfolio_file_format_is_rejected(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        FreelancerProfile::create(['user_id' => $user->id]);

        $file = UploadedFile::fake()->create('archive.zip', 1000, 'application/zip');

        $response = $this->actingAs($user)->post(route('portofolio.store'), [
            'judul' => 'Test Zip Portofolio',
            'berkas' => $file,
        ]);

        $response->assertSessionHasErrors(['berkas']);
    }

    public function test_updating_portfolio_file_removes_old_physical_file(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $profile = FreelancerProfile::create(['user_id' => $user->id]);

        $oldFile = UploadedFile::fake()->image('first-mockup.png')->size(1000);
        $oldPath = $oldFile->store('portofolio', 'local');

        $portofolio = Portofolio::create([
            'freelancer_profile_id' => $profile->id,
            'judul' => 'Initial Title',
            'file_path' => $oldPath,
        ]);

        Storage::disk('local')->assertExists($oldPath);

        $newFile = UploadedFile::fake()->create('revised-doc.pdf', 1500, 'application/pdf');

        $response = $this->actingAs($user)->put(route('portofolio.update', $portofolio), [
            'judul' => 'Updated Title',
            'berkas' => $newFile,
        ]);

        $response->assertRedirect();
        $portofolio->refresh();

        $this->assertNotSame($oldPath, $portofolio->file_path);
        Storage::disk('local')->assertMissing($oldPath);
        Storage::disk('local')->assertExists($portofolio->file_path);
    }

    public function test_deleting_portfolio_deletes_physical_file(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $profile = FreelancerProfile::create(['user_id' => $user->id]);

        $file = UploadedFile::fake()->image('portfolio-to-delete.png')->size(800);
        $path = $file->store('portofolio', 'local');

        $portofolio = Portofolio::create([
            'freelancer_profile_id' => $profile->id,
            'judul' => 'Delete Me',
            'file_path' => $path,
        ]);

        Storage::disk('local')->assertExists($path);

        $response = $this->actingAs($user)->delete(route('portofolio.destroy', $portofolio));

        $response->assertRedirect();
        $this->assertDatabaseMissing('portofolio', ['id' => $portofolio->id]);
        Storage::disk('local')->assertMissing($path);
    }

    #[DataProvider('portfolioWrites')]
    public function test_portfolio_write_rolls_back_when_audit_fails(string $operation, string $action): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $profile = FreelancerProfile::create(['user_id' => $user->id]);
        $path = 'portofolio/original.jpg';
        Storage::disk('local')->put($path, 'original');
        $portfolio = $profile->portofolio()->create(['judul' => 'Judul lama', 'file_path' => $path]);
        $file = UploadedFile::fake()->image('revised.jpg');
        $this->mock(LogAktivitasService::class)->shouldReceive('catat')->once()
            ->withArgs(fn ($userId, $loggedAction) => $loggedAction === $action)
            ->andThrow(new RuntimeException('Audit gagal.'));

        $this->actingAs($user);
        $response = match ($operation) {
            'create' => $this->post(route('portofolio.store'), ['judul' => 'Judul baru', 'berkas' => $file]),
            'replace' => $this->put(route('portofolio.update', $portfolio), ['judul' => 'Judul baru', 'berkas' => $file]),
            'remove' => $this->put(route('portofolio.update', $portfolio), [
                'judul' => 'Judul baru', 'remove_berkas' => true, 'tautan' => 'https://example.test/karya',
            ]),
            'delete' => $this->delete(route('portofolio.destroy', $portfolio)),
        };

        $response->assertServerError();
        $this->assertSame(1, $profile->portofolio()->count());
        $this->assertSame('Judul lama', $portfolio->fresh()?->judul);
        $this->assertSame($path, $portfolio->fresh()?->file_path);
        $this->assertSame([$path], Storage::disk('local')->files('portofolio'));
    }

    public static function portfolioWrites(): array
    {
        return [
            'create' => ['create', 'TAMBAH_PORTOFOLIO'],
            'replace attachment' => ['replace', 'UPDATE_PORTOFOLIO'],
            'remove attachment' => ['remove', 'UPDATE_PORTOFOLIO'],
            'delete item' => ['delete', 'HAPUS_PORTOFOLIO'],
        ];
    }

    public function test_portfolio_file_can_be_downloaded_by_authorized_user(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $profile = FreelancerProfile::create(['user_id' => $user->id]);

        $file = UploadedFile::fake()->image('design.png')->size(500);
        $path = $file->store('portofolio', 'local');

        $portofolio = Portofolio::create([
            'freelancer_profile_id' => $profile->id,
            'judul' => 'Design Project',
            'file_path' => $path,
        ]);

        $response = $this->actingAs($user)->get(route('portofolio.file', $portofolio));
        $response->assertOk();
    }

    public function test_user_cannot_update_or_delete_other_user_portfolio(): void
    {
        $user1 = User::factory()->create(['role' => Role::FREELANCER]);
        $profile1 = FreelancerProfile::create(['user_id' => $user1->id]);
        $portofolio = Portofolio::create([
            'freelancer_profile_id' => $profile1->id,
            'judul' => 'Secret Project',
        ]);

        $user2 = User::factory()->create(['role' => Role::FREELANCER]);
        FreelancerProfile::create(['user_id' => $user2->id]);

        $this->actingAs($user2)
            ->put(route('portofolio.update', $portofolio), ['judul' => 'Hacked Title'])
            ->assertForbidden();

        $this->actingAs($user2)
            ->delete(route('portofolio.destroy', $portofolio))
            ->assertForbidden();
    }

    public function test_portfolio_requires_at_least_link_or_file_and_rejects_non_http_url(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        FreelancerProfile::create(['user_id' => $user->id]);

        $emptyResponse = $this->actingAs($user)->post(route('portofolio.store'), [
            'judul' => 'Portofolio Kosong',
            'deskripsi' => 'Tanpa tautan maupun berkas.',
        ]);

        $emptyResponse->assertSessionHasErrors(['tautan']);

        $ftpResponse = $this->actingAs($user)->post(route('portofolio.store'), [
            'judul' => 'Portofolio Skema FTP',
            'tautan' => 'ftp://example.com/archive',
        ]);

        $ftpResponse->assertSessionHasErrors(['tautan']);
    }
}
