<?php

declare(strict_types=1);

namespace Tests\Feature\Lamaran;

use App\Models\User;
use App\Modules\Lamaran\Enums\StatusLamaran;
use App\Modules\Lamaran\Enums\StatusUndanganLowongan;
use App\Modules\Lamaran\Models\Lamaran;
use App\Modules\Lamaran\Services\UndanganLowonganService;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Enums\StatusAkun;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class PbiM402UndanganLowonganServiceTest extends TestCase
{
    use RefreshDatabase;

    private User $klienUser;

    private int $klienProfileId;

    private int $kategoriId;

    private UndanganLowonganService $service;

    protected function setUp(): void
    {
        parent::setUp();

        $this->klienUser = User::factory()->create(['role' => Role::KLIEN]);
        $this->klienProfileId = $this->createKlienProfile($this->klienUser, 'Klien Pengujian');
        $this->kategoriId = DB::table('kategori_keahlian')->insertGetId([
            'nama' => 'Kategori PBI M4-02',
            'aktif' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        $this->service = $this->app->make(UndanganLowonganService::class);
    }

    public function test_client_can_invite_verified_freelancer_and_both_parties_can_read_the_invitation(): void
    {
        $freelancer = $this->createFreelancer();
        $lowonganId = $this->createLowongan($this->klienProfileId);

        $undangan = $this->service->kirim(
            $this->klienProfileId,
            $lowonganId,
            (int) $freelancer->getKey(),
            'Saya tertarik dengan portofolio Anda.',
            (int) $this->klienUser->getKey()
        );

        $this->assertSame(StatusUndanganLowongan::MENUNGGU, $undangan->status);
        $this->assertDatabaseHas('log_aktivitas', [
            'aksi' => 'KIRIM_UNDANGAN_LOWONGAN',
            'entitas_id' => $undangan->getKey(),
        ]);
        $this->assertSame(
            $undangan->getKey(),
            $this->service->daftarTerkirim($this->klienProfileId)->items()[0]['id']
        );
        $this->assertSame(
            'Klien Pengujian',
            $this->service->daftarMasuk((int) $freelancer->getKey())->items()[0]['klien']['nama']
        );
    }

    public function test_duplicate_pending_invitation_and_freelancer_with_active_application_are_rejected(): void
    {
        $freelancer = $this->createFreelancer();
        $lowonganId = $this->createLowongan($this->klienProfileId);

        $this->service->kirim(
            $this->klienProfileId,
            $lowonganId,
            (int) $freelancer->getKey(),
            'Undangan pertama.',
            (int) $this->klienUser->getKey()
        );

        $this->assertValidationException(
            fn () => $this->service->kirim(
                $this->klienProfileId,
                $lowonganId,
                (int) $freelancer->getKey(),
                'Undangan duplikat.',
                (int) $this->klienUser->getKey()
            ),
            'lowongan_id'
        );

        $applicant = $this->createFreelancer();
        Lamaran::create([
            'lowongan_id' => $lowonganId,
            'freelancer_profile_id' => $applicant->getKey(),
            'proposal' => 'Proposal aktif.',
            'penawaran_harga' => '250000.00',
            'estimasi_hari' => 7,
            'status' => StatusLamaran::DIKIRIM,
        ]);

        $this->assertValidationException(
            fn () => $this->service->kirim(
                $this->klienProfileId,
                $lowonganId,
                (int) $applicant->getKey(),
                'Undangan untuk pelamar aktif.',
                (int) $this->klienUser->getKey()
            ),
            'lowongan_id'
        );

        $previouslyWithdrawnFreelancer = $this->createFreelancer();
        Lamaran::create([
            'lowongan_id' => $lowonganId,
            'freelancer_profile_id' => $previouslyWithdrawnFreelancer->getKey(),
            'proposal' => 'Proposal yang ditarik.',
            'penawaran_harga' => '250000.00',
            'estimasi_hari' => 7,
            'status' => StatusLamaran::DITARIK,
        ]);

        $newInvitation = $this->service->kirim(
            $this->klienProfileId,
            $lowonganId,
            (int) $previouslyWithdrawnFreelancer->getKey(),
            'Undangan setelah lamaran ditarik.',
            (int) $this->klienUser->getKey()
        );
        $this->assertSame(StatusUndanganLowongan::MENUNGGU, $newInvitation->status);
    }

    public function test_invitation_requires_owned_active_job_and_active_verified_freelancer(): void
    {
        $freelancer = $this->createFreelancer();
        $otherClient = User::factory()->create(['role' => Role::KLIEN]);
        $otherClientProfileId = $this->createKlienProfile($otherClient, 'Klien Lain');
        $jobOwnedByOtherClient = $this->createLowongan($otherClientProfileId);
        $inactiveJobId = $this->createLowongan($this->klienProfileId, 'ditutup');

        $this->assertValidationException(
            fn () => $this->service->kirim(
                $this->klienProfileId,
                $jobOwnedByOtherClient,
                (int) $freelancer->getKey(),
                'Pesan.',
                (int) $this->klienUser->getKey()
            ),
            'lowongan_id'
        );
        $this->assertValidationException(
            fn () => $this->service->kirim(
                $this->klienProfileId,
                $inactiveJobId,
                (int) $freelancer->getKey(),
                'Pesan.',
                (int) $this->klienUser->getKey()
            ),
            'lowongan_id'
        );

        $unverifiedFreelancer = $this->createFreelancer('Belum Terverifikasi');
        $activeJobId = $this->createLowongan($this->klienProfileId);
        $this->assertValidationException(
            fn () => $this->service->kirim(
                $this->klienProfileId,
                $activeJobId,
                (int) $unverifiedFreelancer->getKey(),
                'Pesan.',
                (int) $this->klienUser->getKey()
            ),
            'freelancer_profile_id'
        );

        $inactiveFreelancer = $this->createFreelancer('Terverifikasi', StatusAkun::NONAKTIF);
        $this->assertValidationException(
            fn () => $this->service->kirim(
                $this->klienProfileId,
                $activeJobId,
                (int) $inactiveFreelancer->getKey(),
                'Pesan.',
                (int) $this->klienUser->getKey()
            ),
            'freelancer_profile_id'
        );
    }

    public function test_invitation_accepts_every_status_value_supported_as_verified(): void
    {
        foreach (FreelancerProfile::STATUS_VERIFIKASI_DITERIMA as $status) {
            $freelancer = $this->createFreelancer($status);
            $lowonganId = $this->createLowongan($this->klienProfileId);

            $target = $this->service->freelancerUntukDiundang($freelancer->user);
            $this->assertSame($freelancer->getKey(), $target['id']);

            $undangan = $this->service->kirim(
                $this->klienProfileId,
                $lowonganId,
                (int) $freelancer->getKey(),
                'Pesan.',
                (int) $this->klienUser->getKey()
            );

            $this->assertSame(StatusUndanganLowongan::MENUNGGU, $undangan->status);
        }
    }

    public function test_client_can_edit_or_cancel_only_pending_invitation(): void
    {
        $freelancer = $this->createFreelancer();
        $lowonganId = $this->createLowongan($this->klienProfileId);
        $undangan = $this->service->kirim(
            $this->klienProfileId,
            $lowonganId,
            (int) $freelancer->getKey(),
            'Pesan awal.',
            (int) $this->klienUser->getKey()
        );

        $updated = $this->service->ubahPesan(
            $undangan,
            $this->klienProfileId,
            'Pesan diperbarui.',
            (int) $this->klienUser->getKey()
        );
        $this->assertSame('Pesan diperbarui.', $updated->pesan);

        $cancelled = $this->service->batalkan(
            $updated,
            $this->klienProfileId,
            (int) $this->klienUser->getKey()
        );
        $this->assertSame(StatusUndanganLowongan::DIBATALKAN, $cancelled->status);

        $newInvitation = $this->service->kirim(
            $this->klienProfileId,
            $lowonganId,
            (int) $freelancer->getKey(),
            'Undangan setelah pembatalan.',
            (int) $this->klienUser->getKey()
        );
        $this->service->terima(
            $newInvitation,
            (int) $freelancer->getKey(),
            (int) $freelancer->user_id
        );

        $this->assertValidationException(
            fn () => $this->service->ubahPesan(
                $newInvitation,
                $this->klienProfileId,
                'Perubahan setelah diterima.',
                (int) $this->klienUser->getKey()
            ),
            'status'
        );
        $this->assertValidationException(
            fn () => $this->service->batalkan(
                $newInvitation,
                $this->klienProfileId,
                (int) $this->klienUser->getKey()
            ),
            'status'
        );
    }

    public function test_freelancer_can_decline_with_optional_reason_but_can_accept_only_active_job(): void
    {
        $freelancer = $this->createFreelancer();
        $activeJobId = $this->createLowongan($this->klienProfileId);
        $accepted = $this->service->kirim(
            $this->klienProfileId,
            $activeJobId,
            (int) $freelancer->getKey(),
            'Undangan diterima.',
            (int) $this->klienUser->getKey()
        );

        $accepted = $this->service->terima(
            $accepted,
            (int) $freelancer->getKey(),
            (int) $freelancer->user_id
        );
        $this->assertSame(StatusUndanganLowongan::DITERIMA, $accepted->status);
        $this->assertNotNull($accepted->waktu_respons);

        $declinedFreelancer = $this->createFreelancer();
        $declined = $this->service->kirim(
            $this->klienProfileId,
            $activeJobId,
            (int) $declinedFreelancer->getKey(),
            'Undangan ditolak.',
            (int) $this->klienUser->getKey()
        );
        $declined = $this->service->tolak(
            $declined,
            (int) $declinedFreelancer->getKey(),
            'Saat ini belum tersedia.',
            (int) $declinedFreelancer->user_id
        );
        $this->assertSame(StatusUndanganLowongan::DITOLAK, $declined->status);
        $this->assertSame('Saat ini belum tersedia.', $declined->alasan_tolak);

        $thirdFreelancer = $this->createFreelancer();
        $jobToCloseId = $this->createLowongan($this->klienProfileId);
        $pending = $this->service->kirim(
            $this->klienProfileId,
            $jobToCloseId,
            (int) $thirdFreelancer->getKey(),
            'Undangan aktif.',
            (int) $this->klienUser->getKey()
        );

        DB::table('lowongan')->where('id', $pending->lowongan_id)->update(['status' => 'ditutup']);
        $this->assertValidationException(
            fn () => $this->service->terima(
                $pending,
                (int) $thirdFreelancer->getKey(),
                (int) $thirdFreelancer->user_id
            ),
            'undangan'
        );
    }

    public function test_soft_deleted_lowongan_is_marked_inactive_and_cannot_be_accepted(): void
    {
        $freelancer = $this->createFreelancer();
        $lowonganId = $this->createLowongan($this->klienProfileId);
        $undangan = $this->service->kirim(
            $this->klienProfileId,
            $lowonganId,
            (int) $freelancer->getKey(),
            'Undangan untuk lowongan yang akan dihapus.',
            (int) $this->klienUser->getKey()
        );

        DB::table('lowongan')->where('id', $lowonganId)->update(['deleted_at' => now()]);

        $incoming = $this->service->daftarMasuk((int) $freelancer->getKey())->items()[0];
        $this->assertSame('tidak_aktif', $incoming['lowongan']['status']);
        $this->assertFalse($incoming['lowongan']['aktif']);
        $this->assertValidationException(
            fn () => $this->service->terima(
                $undangan,
                (int) $freelancer->getKey(),
                (int) $freelancer->user_id
            ),
            'undangan'
        );
    }

    private function createKlienProfile(User $user, string $organization): int
    {
        return DB::table('klien_profiles')->insertGetId([
            'user_id' => $user->getKey(),
            'nama_organisasi' => $organization,
            'jenis' => 'UMKM',
            'alamat' => 'Alamat Pengujian',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function createFreelancer(
        string $verificationStatus = 'Terverifikasi',
        StatusAkun $accountStatus = StatusAkun::AKTIF
    ): FreelancerProfile {
        $user = User::factory()->create([
            'role' => Role::FREELANCER,
            'status' => $accountStatus,
        ]);

        return FreelancerProfile::create([
            'user_id' => $user->getKey(),
            'bio' => 'Bio Freelancer Pengujian',
            'status_verifikasi' => $verificationStatus,
            'jalur_verifikasi' => 'Portfolio',
            'total_bulan_pengalaman' => 12,
        ]);
    }

    private function createLowongan(int $klienProfileId, string $status = 'aktif'): int
    {
        return DB::table('lowongan')->insertGetId([
            'klien_profile_id' => $klienProfileId,
            'kategori_id' => $this->kategoriId,
            'mode' => 'Freelance',
            'judul' => 'Lowongan Pengujian',
            'deskripsi' => 'Lowongan untuk pengujian undangan.',
            'anggaran_min' => '100000.00',
            'anggaran_maks' => '500000.00',
            'tenggat' => now()->addMonth()->toDateString(),
            'status' => $status,
            'waktu_terbit' => $status === 'aktif' ? now() : null,
            'created_at' => now(),
            'updated_at' => now(),
            'deleted_at' => null,
        ]);
    }

    private function assertValidationException(callable $callback, string $field): void
    {
        try {
            $callback();
            $this->fail("Expected validation error for {$field}.");
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey($field, $exception->errors());
        }
    }
}
