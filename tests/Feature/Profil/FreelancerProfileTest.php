<?php

declare(strict_types=1);

namespace Tests\Feature\Profil;

use App\Models\User;
use App\Modules\Konfigurasi\Models\Keahlian;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Profil\Models\Portofolio;
use App\Modules\Profil\Models\TingkatPengalaman;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Services\LogAktivitasService;
use App\Modules\Shared\Services\PrivateFileCleanupService;
use App\Modules\Ulasan\Models\Ulasan;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Tests\TestCase;

class FreelancerProfileTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
    }

    public function test_freelancer_can_view_own_profile_edit_page(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $profile = FreelancerProfile::create([
            'user_id' => $user->id,
            'bio' => 'Halo saya web developer.',
        ]);

        $response = $this->actingAs($user)->get(route('freelancer-profile.edit'));

        $response->assertOk();
    }

    public function test_freelancer_can_update_bio(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $profile = FreelancerProfile::create([
            'user_id' => $user->id,
            'bio' => 'Bio lama',
        ]);

        $response = $this->actingAs($user)->put(route('freelancer-profile.update'), [
            'bio' => 'Bio baru yang diperbarui dengan pengalaman React dan Laravel.',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('freelancer_profiles', [
            'id' => $profile->id,
            'bio' => 'Bio baru yang diperbarui dengan pengalaman React dan Laravel.',
        ]);
    }

    public function test_freelancer_can_upload_valid_photo(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $profile = FreelancerProfile::create([
            'user_id' => $user->id,
            'bio' => 'Bio developer',
        ]);

        $file = UploadedFile::fake()->image('avatar.jpg', 400, 400)->size(1500); // 1.5 MB

        $response = $this->actingAs($user)->put(route('freelancer-profile.update'), [
            'bio' => 'Bio developer',
            'foto' => $file,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $profile->refresh();
        $this->assertNotNull($profile->foto_path);
        Storage::disk('local')->assertExists($profile->foto_path);
    }

    public function test_photo_exceeding_two_megabytes_is_rejected(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        FreelancerProfile::create([
            'user_id' => $user->id,
        ]);

        $file = UploadedFile::fake()->image('large_avatar.png')->size(2500); // 2.5 MB

        $response = $this->actingAs($user)->put(route('freelancer-profile.update'), [
            'foto' => $file,
        ]);

        $response->assertSessionHasErrors(['foto']);
    }

    public function test_invalid_photo_mime_type_is_rejected(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        FreelancerProfile::create([
            'user_id' => $user->id,
        ]);

        $file = UploadedFile::fake()->create('document.pdf', 500, 'application/pdf');

        $response = $this->actingAs($user)->put(route('freelancer-profile.update'), [
            'foto' => $file,
        ]);

        $response->assertSessionHasErrors(['foto']);
    }

    public function test_old_photo_is_safely_deleted_when_replaced(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $oldFile = UploadedFile::fake()->image('old.png')->size(500);
        $oldPath = $oldFile->store('profile-photos', 'local');

        $profile = FreelancerProfile::create([
            'user_id' => $user->id,
            'foto_path' => $oldPath,
        ]);

        Storage::disk('local')->assertExists($oldPath);

        $newFile = UploadedFile::fake()->image('new.jpg')->size(600);
        $response = $this->actingAs($user)->put(route('freelancer-profile.update'), [
            'foto' => $newFile,
        ]);

        $response->assertRedirect();
        $profile->refresh();

        $this->assertNotSame($oldPath, $profile->foto_path);
        Storage::disk('local')->assertMissing($oldPath);
        Storage::disk('local')->assertExists($profile->foto_path);
    }

    public function test_freelancer_can_delete_photo_and_reverts_to_default(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $oldFile = UploadedFile::fake()->image('to_delete.png')->size(500);
        $oldPath = $oldFile->store('profile-photos', 'local');

        $profile = FreelancerProfile::create([
            'user_id' => $user->id,
            'foto_path' => $oldPath,
        ]);

        Storage::disk('local')->assertExists($oldPath);

        $response = $this->actingAs($user)->delete(route('freelancer-profile.photo.destroy'));

        $response->assertRedirect();
        $profile->refresh();

        $this->assertNull($profile->foto_path);
        Storage::disk('local')->assertMissing($oldPath);
    }

    #[DataProvider('photoChanges')]
    public function test_photo_change_rolls_back_when_audit_fails(string $method, string $route): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $oldPath = 'profile-photos/original.jpg';
        Storage::disk('local')->put($oldPath, 'original');
        $profile = FreelancerProfile::create([
            'user_id' => $user->id,
            'bio' => 'Bio lama',
            'foto_path' => $oldPath,
        ]);
        $this->mock(LogAktivitasService::class)
            ->shouldReceive('catat')->once()->andThrow(new RuntimeException('Audit gagal.'));

        $data = $method === 'PUT'
            ? ['bio' => 'Bio baru', 'foto' => UploadedFile::fake()->image('new.jpg')]
            : [];

        $this->actingAs($user)->call($method, route($route), $data)->assertServerError();

        $this->assertSame($oldPath, $profile->fresh()->foto_path);
        $this->assertSame('Bio lama', $profile->fresh()->bio);
        Storage::disk('local')->assertExists($oldPath);
        $this->assertSame([$oldPath], Storage::disk('local')->files('profile-photos'));
    }

    public static function photoChanges(): array
    {
        return [
            'replace photo' => ['PUT', 'freelancer-profile.update'],
            'delete photo' => ['DELETE', 'freelancer-profile.photo.destroy'],
        ];
    }

    public function test_photo_delete_keeps_pending_cleanup_if_disk_is_unavailable(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $path = 'profile-photos/retry.jpg';
        Storage::disk('local')->put($path, 'original');
        $profile = FreelancerProfile::create(['user_id' => $user->id, 'foto_path' => $path]);
        $cleanup = app(PrivateFileCleanupService::class);
        $this->partialMock(PrivateFileCleanupService::class)
            ->shouldReceive('process')->once()->andThrow(new RuntimeException('Disk tidak tersedia.'));

        $this->actingAs($user)->delete(route('freelancer-profile.photo.destroy'))->assertRedirect();

        $this->assertNull($profile->fresh()->foto_path);
        $this->assertDatabaseHas('private_file_deletions', ['file_path' => $path]);
        Storage::disk('local')->assertExists($path);

        $this->assertSame(1, $cleanup->retryPending());
        Storage::disk('local')->assertMissing($path);
        $this->assertDatabaseMissing('private_file_deletions', ['file_path' => $path]);
    }

    public function test_klien_and_admin_cannot_access_or_update_freelancer_profile(): void
    {
        $klien = User::factory()->create(['role' => Role::KLIEN]);
        $admin = User::factory()->create(['role' => Role::ADMIN]);

        $this->actingAs($klien)
            ->get(route('freelancer-profile.edit'))
            ->assertForbidden();

        $this->actingAs($klien)
            ->put(route('freelancer-profile.update'), ['bio' => 'Hacked'])
            ->assertForbidden();

        $this->actingAs($admin)
            ->get(route('freelancer-profile.edit'))
            ->assertForbidden();

        $this->actingAs($admin)
            ->put(route('freelancer-profile.update'), ['bio' => 'Hacked Admin'])
            ->assertForbidden();
    }

    public function test_public_freelancer_profile_can_be_viewed_by_authenticated_users(): void
    {
        $freelancer = User::factory()->create(['role' => Role::FREELANCER]);
        FreelancerProfile::create([
            'user_id' => $freelancer->id,
            'bio' => 'Profil publik terbuka',
        ]);

        $klien = User::factory()->create(['role' => Role::KLIEN]);

        $response = $this->actingAs($klien)->get(route('freelancer-profile.show', $freelancer));
        $response->assertOk();
    }

    public function test_public_freelancer_profile_displays_selected_skills_without_exposing_cv_metadata(): void
    {
        $freelancer = User::factory()->create(['role' => Role::FREELANCER]);
        $profile = FreelancerProfile::create(['user_id' => $freelancer->id]);
        $profile->forceFill([
            'cv_path' => 'cv/private/resume.pdf',
            'cv_nama_asli' => 'resume.pdf',
        ])->save();
        $skill = Keahlian::query()->create(['nama' => 'Laravel']);
        $profile->keahlian()->attach($skill);

        $client = User::factory()->create(['role' => Role::KLIEN]);

        $this->actingAs($client)
            ->get(route('freelancer-profile.show', $freelancer))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('profil/freelancer/show')
                ->where('keahlian', [['id' => $skill->id, 'nama' => 'Laravel']])
                ->missing('cv')
                ->missing('freelancer.cv_path')
                ->missing('freelancer.cv_nama_asli')
            )
            ->assertDontSee('resume.pdf');
    }

    public function test_public_freelancer_profile_displays_average_rating_and_ignores_moderated_reviews(): void
    {
        TingkatPengalaman::create([
            'nama' => 'Menengah',
            'rentang_bulan_min' => 13,
            'rentang_bulan_max' => 24,
            'kuota_lamaran_harian' => 5,
        ]);

        $freelancer = User::factory()->create(['role' => Role::FREELANCER]);
        $freelancerProfile = FreelancerProfile::create([
            'user_id' => $freelancer->id,
            'bio' => 'Backend engineer Laravel dan PostgreSQL.',
            'total_bulan_pengalaman' => 15,
        ]);

        $klien1 = User::factory()->create(['role' => Role::KLIEN]);
        $klienProfile1 = KlienProfile::create([
            'user_id' => $klien1->id,
            'nama_organisasi' => 'PT Satu',
        ]);

        $klien2 = User::factory()->create(['role' => Role::KLIEN]);
        $klienProfile2 = KlienProfile::create([
            'user_id' => $klien2->id,
            'nama_organisasi' => 'PT Dua',
        ]);

        $klien3 = User::factory()->create(['role' => Role::KLIEN]);
        $klienProfile3 = KlienProfile::create([
            'user_id' => $klien3->id,
            'nama_organisasi' => 'PT Tiga',
        ]);

        $proyek1 = Proyek::create([
            'klien_profile_id' => $klienProfile1->id,
            'freelancer_profile_id' => $freelancerProfile->id,
            'status' => StatusProyek::SELESAI,
            'harga_disepakati' => 1000000,
        ]);
        $proyek2 = Proyek::create([
            'klien_profile_id' => $klienProfile2->id,
            'freelancer_profile_id' => $freelancerProfile->id,
            'status' => StatusProyek::SELESAI,
            'harga_disepakati' => 2000000,
        ]);
        $proyek3 = Proyek::create([
            'klien_profile_id' => $klienProfile3->id,
            'freelancer_profile_id' => $freelancerProfile->id,
            'status' => StatusProyek::SELESAI,
            'harga_disepakati' => 1500000,
        ]);

        Ulasan::create([
            'proyek_id' => $proyek1->id,
            'pemberi_id' => $klien1->id,
            'penerima_id' => $freelancer->id,
            'rating' => 5,
            'komentar' => 'Sangat rapi dan tepat waktu.',
        ]);
        Ulasan::create([
            'proyek_id' => $proyek2->id,
            'pemberi_id' => $klien2->id,
            'penerima_id' => $freelancer->id,
            'rating' => 4,
            'komentar' => 'Komunikasi baik.',
        ]);
        $moderated = Ulasan::create([
            'proyek_id' => $proyek3->id,
            'pemberi_id' => $klien3->id,
            'penerima_id' => $freelancer->id,
            'rating' => 1,
            'komentar' => 'Ulasan dimoderasi.',
        ]);
        $moderated->delete();

        Portofolio::create([
            'freelancer_profile_id' => $freelancerProfile->id,
            'judul' => 'Desain UI Aplikasi',
            'file_path' => 'portofolio/sample.png',
        ]);

        $response = $this->actingAs($klien1)->get(route('freelancer-profile.show', $freelancer));

        $response->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('profil/freelancer/show')
            ->where('freelancer.tingkat_pengalaman', 'Menengah')
            ->where('freelancer.rating_avg', 4.5)
            ->where('freelancer.rating_count', 2)
            ->where('freelancer.proyek_selesai_count', 3)
            ->missing('freelancer.email')
            ->has('reviews', 2)
            ->where('portofolio.0.is_image', true)
        );
    }

    public function test_webp_profile_photo_is_rejected(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        FreelancerProfile::create([
            'user_id' => $user->id,
        ]);

        $file = UploadedFile::fake()->create('avatar.webp', 500, 'image/webp');

        $response = $this->actingAs($user)->put(route('freelancer-profile.update'), [
            'foto' => $file,
        ]);

        $response->assertSessionHasErrors(['foto']);
    }

    /**
     * @return array<string, array{status: string, expected: bool}>
     */
    public static function profileVerificationStatusProvider(): array
    {
        return [
            'approved' => ['status' => 'Approved', 'expected' => true],
            'verified' => ['status' => 'Verified', 'expected' => true],
            'terverifikasi' => ['status' => 'Terverifikasi', 'expected' => true],
            'belum terverifikasi' => ['status' => 'Belum Terverifikasi', 'expected' => false],
            'menunggu' => ['status' => 'Menunggu', 'expected' => false],
            'rejected' => ['status' => 'Rejected', 'expected' => false],
        ];
    }

    #[DataProvider('profileVerificationStatusProvider')]
    public function test_profile_pages_expose_canonical_is_terverifikasi_boolean(string $status, bool $expected): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        FreelancerProfile::create([
            'user_id' => $user->id,
            'status_verifikasi' => $status,
        ]);

        $this->actingAs($user)
            ->get(route('freelancer-profile.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('profil/freelancer/edit')
                ->where('profile.status_verifikasi', $status)
                ->where('profile.is_terverifikasi', $expected)
            );

        $this->actingAs($user)
            ->get(route('freelancer-profile.pendidikan-pengalaman'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('profil/freelancer/pendidikan-pengalaman')
                ->where('profile.is_terverifikasi', $expected)
            );

        $this->actingAs($user)
            ->get(route('portofolio.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('profil/freelancer/portofolio')
                ->where('profile.is_terverifikasi', $expected)
            );

        $this->actingAs($user)
            ->get(route('freelancer-profile.show', $user))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('profil/freelancer/show')
                ->where('freelancer.is_terverifikasi', $expected)
            );
    }
}
