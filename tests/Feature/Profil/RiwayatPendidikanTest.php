<?php

declare(strict_types=1);

namespace Tests\Feature\Profil;

use App\Models\User;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\RiwayatPendidikan;
use App\Modules\Shared\Enums\Role;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RiwayatPendidikanTest extends TestCase
{
    use RefreshDatabase;

    public function test_freelancer_can_add_education(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $profile = FreelancerProfile::create(['user_id' => $user->id]);

        $response = $this->actingAs($user)->post(route('riwayat-pendidikan.store'), [
            'institusi' => 'Universitas Indonesia',
            'jurusan' => 'Ilmu Komputer',
            'tahun_lulus' => 2023,
            'jenis' => 'Formal',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('riwayat_pendidikan', [
            'freelancer_profile_id' => $profile->id,
            'institusi' => 'Universitas Indonesia',
            'jurusan' => 'Ilmu Komputer',
            'tahun_lulus' => 2023,
            'jenis' => 'Formal',
        ]);
    }

    public function test_education_validation_requires_mandatory_fields(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        FreelancerProfile::create(['user_id' => $user->id]);

        $response = $this->actingAs($user)->post(route('riwayat-pendidikan.store'), [
            'institusi' => '',
            'jurusan' => '',
            'tahun_lulus' => '',
            'jenis' => '',
        ]);

        $response->assertSessionHasErrors(['institusi', 'jurusan', 'tahun_lulus', 'jenis']);
    }

    public function test_freelancer_can_update_education(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $profile = FreelancerProfile::create(['user_id' => $user->id]);
        $pendidikan = RiwayatPendidikan::create([
            'freelancer_profile_id' => $profile->id,
            'institusi' => 'Institut Teknologi Bandung',
            'jurusan' => 'Teknik Informatika',
            'tahun_lulus' => 2022,
            'jenis' => 'Formal',
        ]);

        $response = $this->actingAs($user)->put(route('riwayat-pendidikan.update', $pendidikan), [
            'institusi' => 'Institut Teknologi Bandung',
            'jurusan' => 'Sains Komputasi',
            'tahun_lulus' => 2023,
            'jenis' => 'Formal',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('riwayat_pendidikan', [
            'id' => $pendidikan->id,
            'jurusan' => 'Sains Komputasi',
            'tahun_lulus' => 2023,
        ]);
    }

    public function test_freelancer_can_delete_education(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $profile = FreelancerProfile::create(['user_id' => $user->id]);
        $pendidikan = RiwayatPendidikan::create([
            'freelancer_profile_id' => $profile->id,
            'institusi' => 'Telkom University',
            'jurusan' => 'Sistem Informasi',
            'tahun_lulus' => 2024,
            'jenis' => 'Formal',
        ]);

        $response = $this->actingAs($user)->delete(route('riwayat-pendidikan.destroy', $pendidikan));

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseMissing('riwayat_pendidikan', [
            'id' => $pendidikan->id,
        ]);
    }

    public function test_freelancer_cannot_update_or_delete_other_user_education(): void
    {
        $user1 = User::factory()->create(['role' => Role::FREELANCER]);
        $profile1 = FreelancerProfile::create(['user_id' => $user1->id]);
        $pendidikan = RiwayatPendidikan::create([
            'freelancer_profile_id' => $profile1->id,
            'institusi' => 'Universitas Gadjah Mada',
            'jurusan' => 'Teknologi Informasi',
            'tahun_lulus' => 2021,
            'jenis' => 'Formal',
        ]);

        $user2 = User::factory()->create(['role' => Role::FREELANCER]);
        FreelancerProfile::create(['user_id' => $user2->id]);

        $this->actingAs($user2)
            ->put(route('riwayat-pendidikan.update', $pendidikan), [
                'institusi' => 'Hacked University',
                'jurusan' => 'Hacked',
                'tahun_lulus' => 2020,
                'jenis' => 'Formal',
            ])
            ->assertForbidden();

        $this->actingAs($user2)
            ->delete(route('riwayat-pendidikan.destroy', $pendidikan))
            ->assertForbidden();
    }
}
