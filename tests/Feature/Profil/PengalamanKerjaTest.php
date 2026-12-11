<?php

declare(strict_types=1);

namespace Tests\Feature\Profil;

use App\Models\User;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\PengalamanKerja;
use App\Modules\Shared\Enums\Role;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PengalamanKerjaTest extends TestCase
{
    use RefreshDatabase;

    public function test_freelancer_can_add_work_experience(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $profile = FreelancerProfile::create(['user_id' => $user->id]);

        $response = $this->actingAs($user)->post(route('pengalaman-kerja.store'), [
            'posisi' => 'Fullstack Developer',
            'instansi' => 'PT Maju Bersama',
            'tanggal_mulai' => '2023-01-01',
            'tanggal_selesai' => '2023-12-31',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('pengalaman_kerja', [
            'freelancer_profile_id' => $profile->id,
            'posisi' => 'Fullstack Developer',
            'instansi' => 'PT Maju Bersama',
        ]);

        $profile->refresh();
        $this->assertSame(12, $profile->total_bulan_pengalaman);
    }

    public function test_end_date_earlier_than_start_date_is_rejected(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        FreelancerProfile::create(['user_id' => $user->id]);

        $response = $this->actingAs($user)->post(route('pengalaman-kerja.store'), [
            'posisi' => 'Backend Developer',
            'instansi' => 'PT Sukses Selalu',
            'tanggal_mulai' => '2024-05-01',
            'tanggal_selesai' => '2024-01-01', // Earlier than start date!
        ]);

        $response->assertSessionHasErrors(['tanggal_selesai']);
    }

    public function test_overlapping_work_experience_intervals_are_merged_without_double_counting(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $profile = FreelancerProfile::create(['user_id' => $user->id]);

        // Experience A: Januari 2024 s.d. Desember 2024 (12 bulan)
        $this->actingAs($user)->post(route('pengalaman-kerja.store'), [
            'posisi' => 'Frontend Developer',
            'instansi' => 'Perusahaan A',
            'tanggal_mulai' => '2024-01-01',
            'tanggal_selesai' => '2024-12-31',
        ]);

        $profile->refresh();
        $this->assertSame(12, $profile->total_bulan_pengalaman);

        // Experience B: Juli 2024 s.d. Juni 2025 (12 bulan beririsan dengan A)
        $this->actingAs($user)->post(route('pengalaman-kerja.store'), [
            'posisi' => 'Fullstack Engineer',
            'instansi' => 'Perusahaan B',
            'tanggal_mulai' => '2024-07-01',
            'tanggal_selesai' => '2025-06-30',
        ]);

        $profile->refresh();
        // Total should be 18 months (Jan 2024 - Jun 2025), NOT 24 months!
        $this->assertSame(18, $profile->total_bulan_pengalaman);
    }

    public function test_updating_work_experience_recalculates_total_months(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $profile = FreelancerProfile::create(['user_id' => $user->id]);

        $pengalaman = PengalamanKerja::create([
            'freelancer_profile_id' => $profile->id,
            'posisi' => 'Software Engineer',
            'instansi' => 'PT Solusi Tech',
            'tanggal_mulai' => '2024-01-01',
            'tanggal_selesai' => '2024-06-30', // 6 months
        ]);
        $profile->update(['total_bulan_pengalaman' => 6]);

        // Update end date to 2024-12-31 (12 months)
        $this->actingAs($user)->put(route('pengalaman-kerja.update', $pengalaman), [
            'posisi' => 'Software Engineer',
            'instansi' => 'PT Solusi Tech',
            'tanggal_mulai' => '2024-01-01',
            'tanggal_selesai' => '2024-12-31',
        ]);

        $profile->refresh();
        $this->assertSame(12, $profile->total_bulan_pengalaman);
    }

    public function test_deleting_work_experience_recalculates_total_months(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $profile = FreelancerProfile::create(['user_id' => $user->id]);

        $pengalaman = PengalamanKerja::create([
            'freelancer_profile_id' => $profile->id,
            'posisi' => 'Web Designer',
            'instansi' => 'Studio Kreatif',
            'tanggal_mulai' => '2024-01-01',
            'tanggal_selesai' => '2024-12-31',
        ]);
        $profile->update(['total_bulan_pengalaman' => 12]);

        $this->actingAs($user)->delete(route('pengalaman-kerja.destroy', $pengalaman));

        $profile->refresh();
        $this->assertSame(0, $profile->total_bulan_pengalaman);
        $this->assertDatabaseMissing('pengalaman_kerja', ['id' => $pengalaman->id]);
    }

    public function test_ongoing_experience_with_null_end_date_is_handled(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $profile = FreelancerProfile::create(['user_id' => $user->id]);

        // Start 3 months ago until now
        $start = Carbon::now()->subMonths(3)->startOfMonth()->toDateString();

        $this->actingAs($user)->post(route('pengalaman-kerja.store'), [
            'posisi' => 'Lead Developer',
            'instansi' => 'Startup XYZ',
            'tanggal_mulai' => $start,
            'tanggal_selesai' => '', // Ongoing
        ]);

        $profile->refresh();
        $this->assertGreaterThanOrEqual(3, $profile->total_bulan_pengalaman);
    }

    public function test_freelancer_cannot_update_or_delete_other_user_experience(): void
    {
        $user1 = User::factory()->create(['role' => Role::FREELANCER]);
        $profile1 = FreelancerProfile::create(['user_id' => $user1->id]);
        $pengalaman = PengalamanKerja::create([
            'freelancer_profile_id' => $profile1->id,
            'posisi' => 'DevOps Engineer',
            'instansi' => 'PT Cloud Bersama',
            'tanggal_mulai' => '2023-01-01',
            'tanggal_selesai' => '2023-12-31',
        ]);

        $user2 = User::factory()->create(['role' => Role::FREELANCER]);
        FreelancerProfile::create(['user_id' => $user2->id]);

        $this->actingAs($user2)
            ->put(route('pengalaman-kerja.update', $pengalaman), [
                'posisi' => 'Hacked',
                'instansi' => 'Hacked',
                'tanggal_mulai' => '2023-01-01',
                'tanggal_selesai' => '2023-12-31',
            ])
            ->assertForbidden();

        $this->actingAs($user2)
            ->delete(route('pengalaman-kerja.destroy', $pengalaman))
            ->assertForbidden();
    }

    public function test_future_start_or_end_date_is_rejected(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        FreelancerProfile::create(['user_id' => $user->id]);

        $futureStart = Carbon::now()->addDays(10)->toDateString();
        $futureEnd = Carbon::now()->addMonths(3)->toDateString();

        $response = $this->actingAs($user)->post(route('pengalaman-kerja.store'), [
            'posisi' => 'Future Lead',
            'instansi' => 'PT Masa Depan',
            'tanggal_mulai' => $futureStart,
            'tanggal_selesai' => $futureEnd,
        ]);

        $response->assertSessionHasErrors(['tanggal_mulai', 'tanggal_selesai']);
    }
}
