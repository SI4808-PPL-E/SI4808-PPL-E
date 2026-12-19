<?php

declare(strict_types=1);

namespace Tests\Feature\Lamaran;

use App\Models\User;
use App\Modules\Lamaran\Enums\StatusUndanganLowongan;
use App\Modules\Lamaran\Models\Lamaran;
use App\Modules\Lamaran\Services\UndanganLowonganService;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Profil\Models\TingkatPengalaman;
use App\Modules\Shared\Enums\Role;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class NavigasiUndanganKonsistensiTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array<string, array{status: string, expected: bool}>
     */
    public static function verificationStateProvider(): array
    {
        return [
            'approved' => ['status' => 'Approved', 'expected' => true],
            'verified' => ['status' => 'Verified', 'expected' => true],
            'terverifikasi' => ['status' => 'Terverifikasi', 'expected' => true],
            'belum terverifikasi' => ['status' => 'Belum Terverifikasi', 'expected' => false],
            'menunggu' => ['status' => 'Menunggu', 'expected' => false],
            'ditolak' => ['status' => 'Ditolak', 'expected' => false],
            'rejected' => ['status' => 'Rejected', 'expected' => false],
        ];
    }

    #[DataProvider('verificationStateProvider')]
    public function test_freelancer_verification_state_is_consistent_across_all_dynamic_island_pages(
        string $status,
        bool $expected
    ): void {
        $this->withoutVite();

        $user = User::factory()->create(['role' => Role::FREELANCER]);
        FreelancerProfile::create([
            'user_id' => $user->id,
            'status_verifikasi' => $status,
            'total_bulan_pengalaman' => 6,
        ]);

        $this->actingAs($user)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard', false)
                ->where('summary.is_terverifikasi', $expected)
                ->where('nav_counts.is_terverifikasi', $expected)
                ->where('nav_counts.status_verifikasi', $status));

        $this->actingAs($user)
            ->get(route('freelancer-profile.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('profil/freelancer/edit', false)
                ->where('profile.is_terverifikasi', $expected)
                ->where('nav_counts.is_terverifikasi', $expected)
                ->where('nav_counts.status_verifikasi', $status));

        $this->actingAs($user)
            ->get(route('freelancer-profile.pendidikan-pengalaman'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('profil/freelancer/pendidikan-pengalaman', false)
                ->where('profile.is_terverifikasi', $expected)
                ->where('nav_counts.is_terverifikasi', $expected));

        $this->actingAs($user)
            ->get(route('portofolio.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('profil/freelancer/portofolio', false)
                ->where('profile.is_terverifikasi', $expected)
                ->where('nav_counts.is_terverifikasi', $expected));

        $this->actingAs($user)
            ->get(route('lamaran.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('lamaran/index', false)
                ->where('freelancer.is_terverifikasi', $expected)
                ->where('freelancer.status_verifikasi', $status)
                ->where('nav_counts.is_terverifikasi', $expected));

        $this->actingAs($user)
            ->get(route('lamaran.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('lamaran/create', false)
                ->where('freelancer.is_terverifikasi', $expected)
                ->where('nav_counts.is_terverifikasi', $expected));

        $this->actingAs($user)
            ->get(route('proyek.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('proyek/index', false)
                ->where('nav_counts.is_terverifikasi', $expected)
                ->where('nav_counts.status_verifikasi', $status));

        $this->actingAs($user)
            ->get(route('lowongan.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('lowongan/index', false)
                ->where('nav_counts.is_terverifikasi', $expected)
                ->where('nav_counts.status_verifikasi', $status));
    }

    public function test_klien_admin_and_profileless_freelancer_receive_role_safe_navigation_props(): void
    {
        $this->withoutVite();

        $klien = User::factory()->create(['role' => Role::KLIEN]);
        KlienProfile::create([
            'user_id' => $klien->id,
            'nama_organisasi' => 'PT Klien Navigasi',
        ]);

        $this->actingAs($klien)
            ->get(route('proyek.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('proyek/index', false)
                ->where('nav_counts.lowongan_aktif', 0)
                ->missing('nav_counts.is_terverifikasi'));

        $admin = User::factory()->create(['role' => Role::ADMIN]);
        $this->actingAs($admin)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard', false)
                ->where('nav_counts', null));

        $profilelessFreelancer = User::factory()->create(['role' => Role::FREELANCER]);
        $this->actingAs($profilelessFreelancer)
            ->get(route('lamaran.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('lamaran/index', false)
                ->where('freelancer.is_terverifikasi', false)
                ->where('nav_counts.is_terverifikasi', false));
    }

    public function test_accepting_invitation_still_enforces_daily_quota_and_verification_on_lamaran_submit(): void
    {
        $tingkat = TingkatPengalaman::create([
            'nama' => 'Lanjutan Uji',
            'rentang_bulan_min' => 0,
            'rentang_bulan_max' => 11,
            'kuota_lamaran_harian' => 1,
        ]);

        $klien = User::factory()->create(['role' => Role::KLIEN]);
        $klienProfile = KlienProfile::create([
            'user_id' => $klien->id,
            'nama_organisasi' => 'PT Kuota Uji',
        ]);

        $freelancer = User::factory()->create(['role' => Role::FREELANCER]);
        $freelancerProfile = FreelancerProfile::create([
            'user_id' => $freelancer->id,
            'status_verifikasi' => 'Approved',
            'total_bulan_pengalaman' => 6,
            'tingkat_id' => $tingkat->id,
        ]);

        $kategoriId = DB::table('kategori_keahlian')->insertGetId([
            'nama' => 'Kategori Konsistensi Navigasi',
            'aktif' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $otherJobId = $this->createLowongan($klienProfile->id, $kategoriId, 'Lowongan Terpakai');
        $invitedJobId = $this->createLowongan($klienProfile->id, $kategoriId, 'Lowongan Undangan');

        Lamaran::create([
            'lowongan_id' => $otherJobId,
            'freelancer_profile_id' => $freelancerProfile->id,
            'proposal' => 'Lamaran pertama menghabiskan kuota.',
            'penawaran_harga' => '150000.00',
            'estimasi_hari' => 5,
            'status' => 'Dikirim',
        ]);

        $undangan = $this->app->make(UndanganLowonganService::class)->kirim(
            $klienProfile->id,
            $invitedJobId,
            $freelancerProfile->id,
            'Silakan melamar pada lowongan ini.',
            $klien->id
        );

        $this->actingAs($freelancer)
            ->post(route('lamaran.undangan.terima', $undangan))
            ->assertRedirect(route('lamaran.create', ['lowongan_id' => $invitedJobId]));

        $this->assertSame(StatusUndanganLowongan::DITERIMA, $undangan->fresh()->status);

        $this->actingAs($freelancer)
            ->from(route('lamaran.create', ['lowongan_id' => $invitedJobId]))
            ->post(route('lamaran.store'), [
                'lowongan_id' => $invitedJobId,
                'proposal' => 'Mencoba kirim lamaran setelah kuota harian habis.',
                'penawaran_harga' => '200000',
                'estimasi_hari' => 4,
            ])
            ->assertRedirect(route('lamaran.create', ['lowongan_id' => $invitedJobId]))
            ->assertSessionHasErrors(['kuota']);

        $this->assertDatabaseMissing('lamaran', [
            'lowongan_id' => $invitedJobId,
            'freelancer_profile_id' => $freelancerProfile->id,
        ]);
    }

    private function createLowongan(int $klienProfileId, int $kategoriId, string $judul): int
    {
        return DB::table('lowongan')->insertGetId([
            'klien_profile_id' => $klienProfileId,
            'kategori_id' => $kategoriId,
            'mode' => 'Freelance',
            'judul' => $judul,
            'deskripsi' => 'Lowongan pengujian konsistensi undangan.',
            'anggaran_min' => '100000.00',
            'anggaran_maks' => '500000.00',
            'tenggat' => now()->addMonth()->toDateString(),
            'status' => 'aktif',
            'waktu_terbit' => now(),
            'created_at' => now(),
            'updated_at' => now(),
            'deleted_at' => null,
        ]);
    }
}
