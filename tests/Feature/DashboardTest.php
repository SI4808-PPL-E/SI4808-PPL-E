<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\Pengumuman;
use App\Modules\Verifikasi\Enums\JalurVerifikasi;
use App\Modules\Verifikasi\Enums\StatusPengajuan;
use App\Modules\Verifikasi\Models\PengajuanVerifikasi;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page(): void
    {
        $this->get('/dashboard')->assertRedirect('/login');
    }

    public function test_freelancer_can_visit_dashboard_and_receives_freelancer_summary(): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $profile = FreelancerProfile::create([
            'user_id' => $user->id,
            'status_verifikasi' => 'Belum Terverifikasi',
            'total_bulan_pengalaman' => 18,
        ]);

        $response = $this->actingAs($user)->get('/dashboard');

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('role', 'Freelancer')
            ->where('summary.status_verifikasi', 'Belum Terverifikasi')
            ->where('summary.is_terverifikasi', false)
            ->where('summary.total_bulan_pengalaman', 18)
        );
    }

    public function test_klien_can_visit_dashboard_and_receives_organization_summary(): void
    {
        $user = User::factory()->create(['role' => Role::KLIEN]);
        KlienProfile::create([
            'user_id' => $user->id,
            'nama_organisasi' => 'PT JobMate Indonesia',
        ]);

        $response = $this->actingAs($user)->get('/dashboard');

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('role', 'Klien')
            ->where('summary.nama_organisasi', 'PT JobMate Indonesia')
        );
    }

    public function test_announcements_are_filtered_by_audience_and_active_period(): void
    {
        $admin = User::factory()->create(['role' => Role::ADMIN]);
        $freelancer = User::factory()->create(['role' => Role::FREELANCER]);
        FreelancerProfile::create(['user_id' => $freelancer->id]);

        $today = Carbon::today();

        // 1. Valid active announcement for Semua
        $pSemua = Pengumuman::create([
            'admin_id' => $admin->id,
            'judul' => 'Pengumuman Maintenance Platform',
            'isi' => 'Sistem akan maintenance malam ini.',
            'target' => 'Semua',
            'tanggal_mulai' => $today->copy()->subDays(1),
            'tanggal_selesai' => $today->copy()->addDays(2),
            'status' => 'Aktif',
        ]);

        // 2. Valid active announcement for Freelancer
        $pFreelancer = Pengumuman::create([
            'admin_id' => $admin->id,
            'judul' => 'Tips Portofolio Freelancer',
            'isi' => 'Cara meningkatkan peluang lolos verifikasi.',
            'target' => 'Freelancer',
            'tanggal_mulai' => $today->copy()->subDays(2),
            'tanggal_selesai' => $today->copy()->addDays(1),
            'status' => 'Aktif',
        ]);

        // 3. Active announcement for Klien (should NOT be visible to Freelancer)
        $pKlien = Pengumuman::create([
            'admin_id' => $admin->id,
            'judul' => 'Panduan Pasang Proyek Klien',
            'isi' => 'Panduan membuat lowongan.',
            'target' => 'Klien',
            'tanggal_mulai' => $today->copy()->subDays(1),
            'tanggal_selesai' => $today->copy()->addDays(1),
            'status' => 'Aktif',
        ]);

        // 4. Expired announcement (outside date range)
        $pExpired = Pengumuman::create([
            'admin_id' => $admin->id,
            'judul' => 'Promo Awal Bulan',
            'isi' => 'Promo sudah lewat.',
            'target' => 'Semua',
            'tanggal_mulai' => $today->copy()->subDays(10),
            'tanggal_selesai' => $today->copy()->subDays(3),
            'status' => 'Aktif',
        ]);

        // 5. Inactive announcement
        $pNonaktif = Pengumuman::create([
            'admin_id' => $admin->id,
            'judul' => 'Pengumuman Draf',
            'isi' => 'Belum dipublikasikan.',
            'target' => 'Semua',
            'tanggal_mulai' => $today->copy()->subDays(1),
            'tanggal_selesai' => $today->copy()->addDays(1),
            'status' => 'Nonaktif',
        ]);

        $response = $this->actingAs($freelancer)->get('/dashboard');

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->has('pengumuman', 2)
            ->where('pengumuman.0.judul', fn ($judul) => in_array($judul, [
                'Pengumuman Maintenance Platform',
                'Tips Portofolio Freelancer',
            ]))
        );
    }

    public function test_admin_dashboard_returns_live_database_metrics(): void
    {
        $admin = User::factory()->create(['role' => Role::ADMIN]);
        $freelancer = User::factory()->create(['role' => Role::FREELANCER]);
        $freelancerProfile = FreelancerProfile::create(['user_id' => $freelancer->id]);

        $klien = User::factory()->create(['role' => Role::KLIEN]);
        $klienProfile = KlienProfile::create([
            'user_id' => $klien->id,
            'nama_organisasi' => 'PT Admin Uji',
        ]);

        PengajuanVerifikasi::create([
            'freelancer_profile_id' => $freelancerProfile->id,
            'jalur' => JalurVerifikasi::AKADEMIK,
            'status' => StatusPengajuan::PENDING,
        ]);

        Proyek::create([
            'klien_profile_id' => $klienProfile->id,
            'freelancer_profile_id' => $freelancerProfile->id,
            'status' => StatusProyek::BERJALAN,
            'harga_disepakati' => 2500000,
        ]);

        $response = $this->actingAs($admin)->get('/dashboard');

        $response->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('role', 'Admin')
            ->where('summary.total_users', 3)
            ->where('summary.total_freelancer', 1)
            ->where('summary.total_klien', 1)
            ->where('summary.verifikasi_pending_count', 1)
            ->where('summary.verifikasi_akademik_count', 1)
            ->where('summary.proyek_berjalan_count', 1)
            ->where('summary.kendala_terbuka_count', 0)
            ->where('summary.escrow_perputaran_total', 0)
            ->has('summary.antrean_verifikasi', 1)
        );
    }

    /**
     * @return array<string, array{status: ?string, expected: bool}>
     */
    public static function freelancerVerificationProvider(): array
    {
        return [
            'approved' => ['status' => 'Approved', 'expected' => true],
            'verified' => ['status' => 'Verified', 'expected' => true],
            'terverifikasi' => ['status' => 'Terverifikasi', 'expected' => true],
            'belum terverifikasi' => ['status' => 'Belum Terverifikasi', 'expected' => false],
            'menunggu' => ['status' => 'Menunggu', 'expected' => false],
            'rejected' => ['status' => 'Rejected', 'expected' => false],
            'tanpa profil' => ['status' => null, 'expected' => false],
        ];
    }

    #[DataProvider('freelancerVerificationProvider')]
    public function test_freelancer_dashboard_exposes_canonical_is_terverifikasi_boolean(?string $status, bool $expected): void
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);

        if ($status !== null) {
            FreelancerProfile::create([
                'user_id' => $user->id,
                'status_verifikasi' => $status,
                'total_bulan_pengalaman' => 6,
            ]);
        }

        $this->actingAs($user)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('summary.status_verifikasi', $status ?? 'Belum Terverifikasi')
                ->where('summary.is_terverifikasi', $expected)
            );
    }
}
