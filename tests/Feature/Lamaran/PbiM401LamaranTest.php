<?php

declare(strict_types=1);

namespace Tests\Feature\Lamaran;

use App\Models\User;
use App\Modules\Konfigurasi\Services\ConfigurationService;
use App\Modules\Lamaran\Enums\StatusLamaran;
use App\Modules\Lamaran\Models\Lamaran;
use App\Modules\Lamaran\Policies\LamaranPolicy;
use App\Modules\Lamaran\Services\LamaranService;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\TingkatPengalaman;
use App\Modules\Shared\Enums\Role;
use Carbon\Carbon;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PbiM401LamaranTest extends TestCase
{
    use RefreshDatabase;

    private User $freelancerUser;

    private FreelancerProfile $freelancerProfile;

    private TingkatPengalaman $tingkat;

    private int $klienProfileId;

    private int $kategoriId;

    protected function setUp(): void
    {
        parent::setUp();

        $this->tingkat = TingkatPengalaman::create([
            'nama' => 'Pemula',
            'rentang_bulan_min' => 0,
            'rentang_bulan_max' => 11,
            'kuota_lamaran_harian' => 10,
        ]);

        [$this->freelancerUser, $this->freelancerProfile] = $this->createFreelancer();

        $klienUser = User::factory()->create(['role' => Role::KLIEN]);
        $this->klienProfileId = DB::table('klien_profiles')->insertGetId([
            'user_id' => $klienUser->id,
            'nama_organisasi' => 'Klien Pengujian',
            'jenis' => 'UMKM',
            'alamat' => 'Alamat Pengujian',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        $this->kategoriId = DB::table('kategori_keahlian')->insertGetId([
            'nama' => 'Kategori Pengujian',
            'aktif' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function test_create_displays_only_the_lowongan_number(): void
    {
        $this->actingAs($this->freelancerUser)
            ->get(route('lamaran.create', ['lowongan_id' => '45']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('lamaran/create', false)
                ->where('lowonganId', '45')
                ->where('quota.batas', 10)
                ->where('quota.tersisa', 10)
                ->where('freelancer.is_terverifikasi', true)
                ->missing('quota.reset_at')
                ->missing('portofolio')
                ->missing('lowongan'));
    }

    public function test_index_displays_real_status_counts_and_quota(): void
    {
        $this->createLamaran($this->freelancerProfile, $this->createLowongan(), StatusLamaran::DIKIRIM);
        $this->createLamaran($this->freelancerProfile, $this->createLowongan(), StatusLamaran::UNDER_REVIEW);
        $this->createLamaran($this->freelancerProfile, $this->createLowongan(), StatusLamaran::ACCEPTED);

        $this->actingAs($this->freelancerUser)
            ->get(route('lamaran.index', ['status' => StatusLamaran::ACCEPTED->value]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('lamaran/index', false)
                ->where('lamarans.total', 1)
                ->where('status', StatusLamaran::ACCEPTED->value)
                ->where('statistik', [
                    'total' => 3,
                    'Dikirim' => 1,
                    'Under Review' => 1,
                    'Accepted' => 1,
                    'Rejected' => 0,
                    'Ditarik' => 0,
                    'Ditutup' => 0,
                ])
                ->where('quota.batas', 10)
                ->where('freelancer.is_terverifikasi', true)
                ->where('freelancer.status_verifikasi', 'Verified'));

        $this->freelancerProfile->update(['status_verifikasi' => 'Belum Terverifikasi']);

        $this->actingAs($this->freelancerUser->fresh())
            ->get(route('lamaran.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('lamaran/index', false)
                ->where('freelancer.is_terverifikasi', false)
                ->where('freelancer.status_verifikasi', 'Belum Terverifikasi'));
    }

    public function test_verified_freelancer_can_submit_and_audit_excludes_proposal(): void
    {
        $this->actingAs($this->freelancerUser)
            ->post(route('lamaran.store'), $this->validPayload())
            ->assertRedirect(route('lamaran.index'));

        $lamaran = Lamaran::query()->sole();

        $this->assertSame(StatusLamaran::DIKIRIM, $lamaran->status);
        $this->assertSame('250000.00', $lamaran->penawaran_harga);
        $this->assertSame(7, $lamaran->estimasi_hari);

        $log = DB::table('log_aktivitas')->where('aksi', 'KIRIM_LAMARAN')->sole();
        $dataBaru = json_decode($log->data_baru, true, flags: JSON_THROW_ON_ERROR);
        $this->assertSame(StatusLamaran::DIKIRIM->value, $dataBaru['status']);
        $this->assertArrayNotHasKey('proposal', $dataBaru);
    }

    public function test_create_and_store_reject_unverified_freelancer_with_guidance(): void
    {
        $this->freelancerProfile->update(['status_verifikasi' => 'Belum Terverifikasi']);

        $this->actingAs($this->freelancerUser)
            ->from(route('lamaran.create'))
            ->post(route('lamaran.store'), $this->validPayload())
            ->assertRedirect(route('lamaran.create'))
            ->assertSessionHasErrors(['status_verifikasi']);

        $this->assertDatabaseCount('lamaran', 0);
    }

    public function test_profile_and_tingkat_pengalaman_must_exist(): void
    {
        $userWithoutProfile = User::factory()->create(['role' => Role::FREELANCER]);

        $this->actingAs($userWithoutProfile)
            ->from(route('lamaran.create'))
            ->post(route('lamaran.store'), $this->validPayload())
            ->assertSessionHasErrors(['freelancer_profile']);

        $this->freelancerProfile->update(['tingkat_id' => null]);

        $this->actingAs($this->freelancerUser)
            ->from(route('lamaran.create'))
            ->post(route('lamaran.store'), $this->validPayload())
            ->assertSessionHasErrors(['tingkat_id']);
    }

    public function test_verification_check_precedes_quota_and_duplicate_checks(): void
    {
        $this->tingkat->update(['kuota_lamaran_harian' => 1]);
        $this->createLamaran($this->freelancerProfile, $this->createLowongan(), StatusLamaran::DITARIK);
        $this->freelancerProfile->update(['status_verifikasi' => 'Belum Terverifikasi']);

        $this->actingAs($this->freelancerUser)
            ->from(route('lamaran.create'))
            ->post(route('lamaran.store'), $this->validPayload())
            ->assertSessionHasErrors(['status_verifikasi'])
            ->assertSessionDoesntHaveErrors(['kuota', 'lowongan_id']);
    }

    public function test_quota_counts_withdrawn_applications_and_uses_half_open_wib_day(): void
    {
        $this->tingkat->update(['kuota_lamaran_harian' => 1]);

        try {
            Carbon::setTestNow('2026-10-31 16:59:59 UTC');
            $this->createLamaran(
                $this->freelancerProfile,
                $this->createLowongan(),
                StatusLamaran::DITARIK,
                Carbon::parse('2026-10-30 17:00:00 UTC')
            );

            $this->actingAs($this->freelancerUser)
                ->from(route('lamaran.create'))
                ->post(route('lamaran.store'), $this->validPayload())
                ->assertSessionHasErrors(['kuota']);

            Carbon::setTestNow('2026-10-31 17:01:00 UTC');
            $this->actingAs($this->freelancerUser)
                ->post(route('lamaran.store'), $this->validPayload())
                ->assertRedirect(route('lamaran.index'));
        } finally {
            Carbon::setTestNow();
        }
    }

    public function test_scheduled_quota_changes_summary_and_submission_at_midnight_wib(): void
    {
        $this->tingkat->update(['kuota_lamaran_harian' => 1]);
        $admin = User::factory()->create(['role' => Role::ADMIN]);

        try {
            $service = app(LamaranService::class);
            Carbon::setTestNow('2026-10-31 23:59:59 Asia/Jakarta');
            CarbonImmutable::setTestNow('2026-10-31 23:59:59 Asia/Jakarta');
            app(ConfigurationService::class)->perbaruiTingkat($admin, $this->tingkat->id, [
                'rentang_bulan_min' => 0,
                'rentang_bulan_max' => 11,
                'kuota_lamaran_harian' => 2,
            ]);
            $this->assertSame(1, $service->ringkasanKuota($this->freelancerProfile)['batas']);
            $this->createLamaran($this->freelancerProfile, $this->createLowongan());
            $this->actingAs($this->freelancerUser)
                ->post(route('lamaran.store'), $this->validPayload())
                ->assertSessionHasErrors(['kuota']);

            Carbon::setTestNow('2026-11-01 00:00:00 Asia/Jakarta');
            CarbonImmutable::setTestNow('2026-11-01 00:00:00 Asia/Jakarta');
            $this->assertSame(2, $service->ringkasanKuota($this->freelancerProfile)['batas']);
            $this->createLamaran($this->freelancerProfile, $this->createLowongan());
            $this->actingAs($this->freelancerUser)
                ->post(route('lamaran.store'), $this->validPayload())
                ->assertRedirect(route('lamaran.index'))
                ->assertSessionHasNoErrors();
            $this->assertSame(0, $service->ringkasanKuota($this->freelancerProfile)['tersisa']);
        } finally {
            Carbon::setTestNow();
            CarbonImmutable::setTestNow();
        }
    }

    public function test_quota_day_boundaries_use_the_application_timezone(): void
    {
        $this->tingkat->update(['kuota_lamaran_harian' => 1]);
        config(['app.timezone' => 'Asia/Jakarta']);

        try {
            Carbon::setTestNow('2026-10-31 23:59:00 Asia/Jakarta');
            $this->createLamaran(
                $this->freelancerProfile,
                $this->createLowongan(),
                StatusLamaran::DITARIK,
                Carbon::parse('2026-10-31 23:59:00 Asia/Jakarta')
            );

            $this->assertSame(1, app(LamaranService::class)->ringkasanKuota($this->freelancerProfile)['terpakai']);

            Carbon::setTestNow('2026-11-01 00:01:00 Asia/Jakarta');
            $this->assertSame(0, app(LamaranService::class)->ringkasanKuota($this->freelancerProfile)['terpakai']);

            $this->actingAs($this->freelancerUser)
                ->post(route('lamaran.store'), $this->validPayload())
                ->assertRedirect(route('lamaran.index'));
        } finally {
            Carbon::setTestNow();
            config(['app.timezone' => 'UTC']);
        }
    }

    public function test_duplicate_precheck_returns_a_specific_error(): void
    {
        $lowonganId = $this->createLowongan();
        $this->createLamaran($this->freelancerProfile, $lowonganId);

        $this->actingAs($this->freelancerUser)
            ->from(route('lamaran.create'))
            ->post(route('lamaran.store'), $this->validPayload(['lowongan_id' => $lowonganId]))
            ->assertSessionHasErrors(['lowongan_id']);
    }

    public function test_withdrawn_application_can_be_resubmitted_without_losing_history(): void
    {
        $lowonganId = $this->createLowongan();
        $withdrawn = $this->createLamaran(
            $this->freelancerProfile,
            $lowonganId,
            StatusLamaran::DITARIK
        );

        $this->actingAs($this->freelancerUser)
            ->post(route('lamaran.store'), $this->validPayload(['lowongan_id' => $lowonganId]))
            ->assertRedirect(route('lamaran.index'));

        $this->assertDatabaseCount('lamaran', 2);
        $this->assertDatabaseHas('lamaran', [
            'id' => $withdrawn->id,
            'status' => StatusLamaran::DITARIK->value,
        ]);
        $this->assertDatabaseHas('lamaran', [
            'lowongan_id' => $lowonganId,
            'freelancer_profile_id' => $this->freelancerProfile->id,
            'status' => StatusLamaran::DIKIRIM->value,
        ]);
    }

    public function test_resubmission_after_withdrawal_consumes_another_daily_quota_attempt(): void
    {
        $this->tingkat->update(['kuota_lamaran_harian' => 2]);

        try {
            Carbon::setTestNow('2026-10-31 16:00:00 UTC');
            $lowonganId = $this->createLowongan();
            $this->createLamaran($this->freelancerProfile, $lowonganId, StatusLamaran::DITARIK);

            $this->actingAs($this->freelancerUser)
                ->post(route('lamaran.store'), $this->validPayload(['lowongan_id' => $lowonganId]))
                ->assertRedirect(route('lamaran.index'));

            $this->assertSame(
                2,
                app(LamaranService::class)->ringkasanKuota($this->freelancerProfile)['terpakai']
            );

            $this->actingAs($this->freelancerUser)
                ->from(route('lamaran.create'))
                ->post(route('lamaran.store'), $this->validPayload())
                ->assertSessionHasErrors(['kuota']);
        } finally {
            Carbon::setTestNow();
        }
    }

    public function test_non_active_lowongan_cannot_receive_a_lamaran(): void
    {
        foreach (['draf', 'ditutup', 'dibatalkan'] as $status) {
            $lowonganId = $this->createLowongan($status);

            $this->actingAs($this->freelancerUser)
                ->from(route('lamaran.create'))
                ->post(route('lamaran.store'), $this->validPayload(['lowongan_id' => $lowonganId]))
                ->assertRedirect(route('lamaran.create'))
                ->assertSessionHasErrors(['lowongan_id']);
        }

        $this->assertDatabaseCount('lamaran', 0);
    }

    public function test_soft_deleted_lowongan_cannot_receive_a_lamaran(): void
    {
        $lowonganId = $this->createLowongan(deleted: true);

        $this->actingAs($this->freelancerUser)
            ->from(route('lamaran.create'))
            ->post(route('lamaran.store'), $this->validPayload(['lowongan_id' => $lowonganId]))
            ->assertRedirect(route('lamaran.create'))
            ->assertSessionHasErrors(['lowongan_id']);

        $this->assertDatabaseCount('lamaran', 0);
    }

    public function test_nonexistent_lowongan_returns_validation_error_instead_of_server_error(): void
    {
        $this->actingAs($this->freelancerUser)
            ->from(route('lamaran.create'))
            ->post(route('lamaran.store'), $this->validPayload(['lowongan_id' => 999999999]))
            ->assertRedirect(route('lamaran.create'))
            ->assertSessionHasErrors(['lowongan_id']);

        $this->assertDatabaseCount('lamaran', 0);
    }

    public function test_unique_constraint_fallback_does_not_return_server_error(): void
    {
        if (DB::getDriverName() !== 'sqlite') {
            $this->markTestSkipped('SQLite trigger digunakan untuk mensimulasikan kondisi race pada tes ini.');
        }

        DB::unprepared(<<<'SQL'
            CREATE TRIGGER simulate_concurrent_lamaran BEFORE INSERT ON lamaran
            BEGIN
                INSERT INTO lamaran (
                    lowongan_id, freelancer_profile_id, proposal, penawaran_harga,
                    estimasi_hari, status, created_at, updated_at
                ) VALUES (
                    NEW.lowongan_id, NEW.freelancer_profile_id, NEW.proposal, NEW.penawaran_harga,
                    NEW.estimasi_hari, NEW.status, NEW.created_at, NEW.updated_at
                );
            END;
        SQL);

        $this->actingAs($this->freelancerUser)
            ->from(route('lamaran.create'))
            ->post(route('lamaran.store'), $this->validPayload())
            ->assertRedirect(route('lamaran.create'))
            ->assertSessionHasErrors(['lowongan_id']);

        $this->assertDatabaseCount('lamaran', 0);
    }

    public function test_price_outside_numeric_range_is_rejected(): void
    {
        foreach (['0.00', '0.001', '10000000000000.00'] as $price) {
            $this->actingAs($this->freelancerUser)
                ->from(route('lamaran.create'))
                ->post(route('lamaran.store'), $this->validPayload([
                    'lowongan_id' => $this->createLowongan(),
                    'penawaran_harga' => $price,
                ]))
                ->assertSessionHasErrors(['penawaran_harga']);
        }

        $this->assertDatabaseCount('lamaran', 0);
    }

    public function test_price_accepts_the_documented_numeric_boundaries(): void
    {
        foreach (['0.01', '9999999999999.99'] as $price) {
            $this->actingAs($this->freelancerUser)
                ->post(route('lamaran.store'), $this->validPayload([
                    'lowongan_id' => $this->createLowongan(),
                    'penawaran_harga' => $price,
                ]))
                ->assertRedirect(route('lamaran.index'));
        }

        $this->assertDatabaseCount('lamaran', 2);
    }

    public function test_lowongan_id_must_be_a_positive_integer_without_exists_validation(): void
    {
        foreach ([0, 1.5, 'not-a-number'] as $lowonganId) {
            $this->actingAs($this->freelancerUser)
                ->from(route('lamaran.create'))
                ->post(route('lamaran.store'), $this->validPayload([
                    'lowongan_id' => $lowonganId,
                ]))
                ->assertSessionHasErrors(['lowongan_id']);
        }
    }

    public function test_estimated_days_must_be_a_positive_integer(): void
    {
        foreach ([0, 1.5, 'abc'] as $days) {
            $this->actingAs($this->freelancerUser)
                ->from(route('lamaran.create'))
                ->post(route('lamaran.store'), $this->validPayload([
                    'lowongan_id' => $this->createLowongan(),
                    'estimasi_hari' => $days,
                ]))
                ->assertSessionHasErrors(['estimasi_hari']);
        }
    }

    public function test_status_filter_uses_enum_validation(): void
    {
        $this->actingAs($this->freelancerUser)
            ->from(route('lamaran.index'))
            ->get(route('lamaran.index', ['status' => 'Not a status']))
            ->assertSessionHasErrors(['status']);
    }

    public function test_owner_can_withdraw_only_a_sent_application(): void
    {
        $lamaran = $this->createLamaran($this->freelancerProfile, $this->createLowongan());

        $this->actingAs($this->freelancerUser)
            ->post(route('lamaran.tarik', $lamaran))
            ->assertRedirect(route('lamaran.index'));

        $this->assertSame(StatusLamaran::DITARIK, $lamaran->fresh()->status);
        $this->assertNotNull($lamaran->fresh()->waktu_penarikan);
        $this->assertDatabaseHas('log_aktivitas', ['aksi' => 'TARIK_LAMARAN']);
    }

    public function test_withdrawal_from_non_sent_status_is_rejected(): void
    {
        foreach ([StatusLamaran::UNDER_REVIEW, StatusLamaran::ACCEPTED, StatusLamaran::REJECTED, StatusLamaran::DITARIK, StatusLamaran::DITUTUP] as $status) {
            $lamaran = $this->createLamaran($this->freelancerProfile, $this->createLowongan(), $status);

            $this->actingAs($this->freelancerUser)
                ->from(route('lamaran.index'))
                ->post(route('lamaran.tarik', $lamaran))
                ->assertSessionHasErrors(['status']);
        }
    }

    public function test_policy_is_auto_discovered_and_checks_owner_before_status(): void
    {
        $this->assertInstanceOf(
            LamaranPolicy::class,
            Gate::getPolicyFor(Lamaran::class)
        );

        $lamaran = $this->createLamaran(
            $this->freelancerProfile,
            $this->createLowongan(),
            StatusLamaran::DITARIK
        );
        [$otherUser] = $this->createFreelancer();

        $this->actingAs($otherUser)
            ->post(route('lamaran.tarik', $lamaran))
            ->assertForbidden();
    }

    public function test_klien_and_admin_are_forbidden_from_all_freelancer_routes(): void
    {
        $lamaran = $this->createLamaran($this->freelancerProfile, $this->createLowongan());

        foreach ([Role::KLIEN, Role::ADMIN] as $role) {
            $user = User::factory()->create(['role' => $role]);

            $this->actingAs($user)->get(route('lamaran.create'))->assertForbidden();
            $this->actingAs($user)->post(route('lamaran.store'), [])->assertForbidden();
            $this->actingAs($user)->post(route('lamaran.tarik', $lamaran))->assertForbidden();
        }
    }

    public function test_listing_query_count_is_constant_for_three_and_ten_applications(): void
    {
        for ($i = 0; $i < 3; $i++) {
            $this->createLamaran($this->freelancerProfile, $this->createLowongan());
        }

        $queryCounts = [0, 0, 0];
        $phase = 0;
        DB::listen(function ($query) use (&$queryCounts, &$phase) {
            $sql = strtolower(ltrim($query->sql));

            if (str_starts_with($sql, 'select') && str_contains($sql, 'lamaran')) {
                $queryCounts[$phase]++;
            }
        });

        Model::preventLazyLoading(true);

        try {
            $this->actingAs($this->freelancerUser)
                ->get(route('lamaran.index'))
                ->assertOk();

            $phase = 1;
            for ($i = 0; $i < 7; $i++) {
                $this->createLamaran($this->freelancerProfile, $this->createLowongan());
            }

            $phase = 2;
            $this->actingAs($this->freelancerUser)
                ->get(route('lamaran.index'))
                ->assertOk();
        } finally {
            Model::preventLazyLoading(false);
        }

        $this->assertSame($queryCounts[0], $queryCounts[2]);
    }

    /**
     * @return array{User, FreelancerProfile}
     */
    private function createFreelancer(
        string $verificationStatus = 'Verified',
        ?int $tingkatId = null
    ): array {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $profile = FreelancerProfile::create([
            'user_id' => $user->id,
            'status_verifikasi' => $verificationStatus,
            'tingkat_id' => $tingkatId ?? $this->tingkat->id,
        ]);

        return [$user, $profile];
    }

    private function createLowongan(string $status = 'aktif', bool $deleted = false): int
    {
        return DB::table('lowongan')->insertGetId([
            'klien_profile_id' => $this->klienProfileId,
            'kategori_id' => $this->kategoriId,
            'mode' => 'Freelance',
            'judul' => 'Lowongan Pengujian',
            'deskripsi' => 'Lowongan untuk pengujian PBI M4-01.',
            'anggaran_min' => '100000.00',
            'anggaran_maks' => '500000.00',
            'tenggat' => now()->addMonth()->toDateString(),
            'status' => $status,
            'waktu_terbit' => $status === 'aktif' ? now() : null,
            'created_at' => now(),
            'updated_at' => now(),
            'deleted_at' => $deleted ? now() : null,
        ]);
    }

    private function createLamaran(
        FreelancerProfile $profile,
        int $lowonganId,
        StatusLamaran $status = StatusLamaran::DIKIRIM,
        ?Carbon $createdAt = null
    ): Lamaran {
        $timestamp = $createdAt ?? now();

        return Lamaran::create([
            'lowongan_id' => $lowonganId,
            'freelancer_profile_id' => $profile->id,
            'proposal' => 'Proposal pengujian',
            'penawaran_harga' => '250000.00',
            'estimasi_hari' => 7,
            'status' => $status,
            'created_at' => $timestamp,
            'updated_at' => $timestamp,
        ]);
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function validPayload(array $overrides = []): array
    {
        return array_merge([
            'lowongan_id' => $this->createLowongan(),
            'proposal' => 'Saya tertarik dengan proyek ini.',
            'penawaran_harga' => '250000.00',
            'estimasi_hari' => 7,
        ], $overrides);
    }
}
