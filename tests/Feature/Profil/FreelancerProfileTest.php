<?php

declare(strict_types=1);

namespace Tests\Feature\Profil;

use App\Models\User;
use App\Modules\Konfigurasi\Models\Keahlian;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Shared\Enums\Role;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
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
        $profile = FreelancerProfile::create([
            'user_id' => $freelancer->id,
            'cv_path' => 'cv/private/resume.pdf',
            'cv_nama_asli' => 'resume.pdf',
        ]);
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
            );
    }
}
