<?php

declare(strict_types=1);

namespace Tests\Feature\Lamaran;

use App\Models\User;
use App\Modules\Lamaran\Enums\StatusLamaran;
use App\Modules\Lamaran\Enums\StatusUndanganLowongan;
use App\Modules\Lamaran\Models\Lamaran;
use App\Modules\Lamaran\Models\UndanganLowongan;
use App\Modules\Lamaran\Services\UndanganLowonganService;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Enums\StatusAkun;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class PbiM402UndanganLowonganTest extends TestCase
{
    use RefreshDatabase;

    private User $klienUser;

    private int $klienProfileId;

    private User $freelancerUser;

    private FreelancerProfile $freelancerProfile;

    private int $lowonganId;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();

        $this->klienUser = User::factory()->create(['role' => Role::KLIEN]);
        $this->klienProfileId = $this->createKlienProfile($this->klienUser, 'Klien Pemilik');
        $this->freelancerUser = User::factory()->create(['role' => Role::FREELANCER]);
        $this->freelancerProfile = $this->createFreelancerProfile($this->freelancerUser);
        $kategoriId = DB::table('kategori_keahlian')->insertGetId([
            'nama' => 'Kategori PBI M4-02 HTTP',
            'aktif' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        $this->lowonganId = $this->createLowongan($this->klienProfileId, $kategoriId);
    }

    public function test_client_can_read_sent_invitations_but_cannot_manage_another_clients_invitation(): void
    {
        $undangan = $this->createInvitation();

        $this->actingAs($this->klienUser)
            ->get(route('lamaran.undangan.terkirim'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('lamaran/undangan/terkirim', false)
                ->has('undangans.data', 1)
                ->where('undangans.data.0.id', $undangan->getKey()));

        $this->actingAs($this->klienUser)
            ->put(route('lamaran.undangan.update', $undangan), [
                'pesan' => 'Pesan baru dari pemilik.',
            ])
            ->assertRedirect(route('lamaran.undangan.terkirim'));
        $this->assertSame('Pesan baru dari pemilik.', $undangan->fresh()->pesan);

        $otherClient = User::factory()->create(['role' => Role::KLIEN]);
        $this->createKlienProfile($otherClient, 'Klien Lain');

        $this->actingAs($otherClient)
            ->put(route('lamaran.undangan.update', $undangan), [
                'pesan' => 'Pesan yang tidak berhak diubah.',
            ])
            ->assertForbidden();

        $this->actingAs($otherClient)
            ->get(route('lamaran.undangan.terkirim'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->has('undangans.data', 0));

        $this->actingAs($this->klienUser)
            ->delete(route('lamaran.undangan.destroy', $undangan))
            ->assertRedirect(route('lamaran.undangan.terkirim'));
        $this->assertSame(StatusUndanganLowongan::DIBATALKAN, $undangan->fresh()->status);
    }

    public function test_client_can_open_invitation_form_from_verified_public_profile(): void
    {
        $this->freelancerProfile->update(['status_verifikasi' => 'Approved']);

        $this->actingAs($this->klienUser)
            ->get(route('lamaran.undangan.buat', $this->freelancerUser))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('lamaran/undangan/buat', false)
                ->where('freelancer.id', $this->freelancerProfile->getKey())
                ->where('freelancer.name', $this->freelancerUser->name)
                ->has('lowongans', 1));
    }

    public function test_client_can_send_invitation_from_the_profile_entry_point(): void
    {
        $this->freelancerProfile->update(['status_verifikasi' => 'Approved']);

        $this->actingAs($this->klienUser)
            ->post(route('lamaran.undangan.store'), [
                'lowongan_id' => $this->lowonganId,
                'freelancer_profile_id' => $this->freelancerProfile->getKey(),
                'pesan' => 'Mari berdiskusi mengenai lowongan ini.',
            ])
            ->assertRedirect(route('lamaran.undangan.terkirim'));

        $this->assertDatabaseHas('undangan_lowongan', [
            'lowongan_id' => $this->lowonganId,
            'klien_profile_id' => $this->klienProfileId,
            'freelancer_profile_id' => $this->freelancerProfile->getKey(),
            'status' => StatusUndanganLowongan::MENUNGGU->value,
        ]);
    }

    public function test_client_sees_application_conflict_on_the_selected_job(): void
    {
        Lamaran::create([
            'lowongan_id' => $this->lowonganId,
            'freelancer_profile_id' => $this->freelancerProfile->getKey(),
            'proposal' => 'Proposal sebelumnya.',
            'penawaran_harga' => '250000.00',
            'estimasi_hari' => 7,
            'status' => StatusLamaran::REJECTED,
        ]);

        $this->actingAs($this->klienUser)
            ->from(route('lamaran.undangan.buat', $this->freelancerUser))
            ->post(route('lamaran.undangan.store'), [
                'lowongan_id' => $this->lowonganId,
                'freelancer_profile_id' => $this->freelancerProfile->getKey(),
                'pesan' => 'Mari berdiskusi mengenai lowongan ini.',
            ])
            ->assertRedirect(route('lamaran.undangan.buat', $this->freelancerUser))
            ->assertSessionHasErrors([
                'lowongan_id' => 'Freelancer sudah pernah melamar pada lowongan ini dan lamarannya belum ditarik.',
            ]);

        $this->assertDatabaseMissing('undangan_lowongan', [
            'lowongan_id' => $this->lowonganId,
            'freelancer_profile_id' => $this->freelancerProfile->getKey(),
        ]);
    }

    public function test_invited_freelancer_can_accept_and_is_redirected_to_the_standard_application_form(): void
    {
        $this->freelancerProfile->update(['status_verifikasi' => 'Approved']);
        $undangan = $this->createInvitation();

        $this->actingAs($this->freelancerUser)
            ->post(route('lamaran.undangan.terima', $undangan))
            ->assertRedirect(route('lamaran.create', ['lowongan_id' => $this->lowonganId]));

        $this->assertSame(
            StatusUndanganLowongan::DITERIMA,
            $undangan->fresh()->status
        );
        $this->assertSame(0, DB::table('lamaran')->count());
    }

    public function test_unrelated_freelancer_cannot_respond_and_invited_freelancer_can_decline(): void
    {
        $undangan = $this->createInvitation();
        $unrelatedUser = User::factory()->create(['role' => Role::FREELANCER]);
        $this->createFreelancerProfile($unrelatedUser);

        $this->actingAs($unrelatedUser)
            ->post(route('lamaran.undangan.terima', $undangan))
            ->assertForbidden();

        $this->actingAs($this->freelancerUser)
            ->post(route('lamaran.undangan.tolak', $undangan), [
                'alasan_tolak' => 'Saat ini belum tersedia.',
            ])
            ->assertRedirect(route('lamaran.undangan.masuk'));

        $this->assertSame(StatusUndanganLowongan::DITOLAK, $undangan->fresh()->status);
        $this->assertSame('Saat ini belum tersedia.', $undangan->fresh()->alasan_tolak);
    }

    /**
     * @return array<string, array{0: string}>
     */
    public static function supportedVerificationStatusesProvider(): array
    {
        return [
            'approved' => ['Approved'],
            'verified' => ['Verified'],
            'terverifikasi' => ['Terverifikasi'],
        ];
    }

    /**
     * @return array<string, array{0: string}>
     */
    public static function ineligibleVerificationStatusesProvider(): array
    {
        return [
            'belum terverifikasi' => ['Belum Terverifikasi'],
            'menunggu' => ['Menunggu'],
            'pending' => ['Pending'],
            'rejected' => ['Rejected'],
            'ditolak' => ['Ditolak'],
            'dibatalkan' => ['Dibatalkan'],
        ];
    }

    #[DataProvider('supportedVerificationStatusesProvider')]
    public function test_verified_freelancer_can_access_incoming_invitations_across_supported_statuses(string $status): void
    {
        $this->freelancerProfile->update(['status_verifikasi' => $status]);
        $undangan = $this->createInvitation();

        $this->actingAs($this->freelancerUser->fresh())
            ->get(route('lamaran.undangan.masuk'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('lamaran/undangan/masuk', false)
                ->has('undangans.data', 1)
                ->where('undangans.data.0.id', $undangan->getKey()));
    }

    #[DataProvider('ineligibleVerificationStatusesProvider')]
    public function test_unverified_freelancer_cannot_access_incoming_invitations(string $status): void
    {
        $this->freelancerProfile->update(['status_verifikasi' => $status]);

        $this->actingAs($this->freelancerUser->fresh())
            ->get(route('lamaran.undangan.masuk'))
            ->assertForbidden();
    }

    public function test_inactive_freelancer_and_unauthorized_roles_cannot_access_incoming_invitations(): void
    {
        $this->get(route('lamaran.undangan.masuk'))->assertRedirect(route('login'));

        $this->freelancerUser->update(['status' => StatusAkun::NONAKTIF]);
        $this->actingAs($this->freelancerUser->fresh())
            ->get(route('lamaran.undangan.masuk'))
            ->assertForbidden();

        $freelancerWithoutProfile = User::factory()->create(['role' => Role::FREELANCER]);
        $this->actingAs($freelancerWithoutProfile)
            ->get(route('lamaran.undangan.masuk'))
            ->assertForbidden();

        $this->actingAs($this->klienUser)
            ->get(route('lamaran.undangan.masuk'))
            ->assertForbidden();

        $admin = User::factory()->create(['role' => Role::ADMIN]);
        $this->actingAs($admin)
            ->get(route('lamaran.undangan.masuk'))
            ->assertForbidden();
    }

    #[DataProvider('supportedVerificationStatusesProvider')]
    public function test_invited_freelancer_can_decline_across_supported_verification_statuses(string $status): void
    {
        $this->freelancerProfile->update(['status_verifikasi' => $status]);
        $undangan = $this->createInvitation();

        $this->actingAs($this->freelancerUser->fresh())
            ->post(route('lamaran.undangan.tolak', $undangan), [
                'alasan_tolak' => "Ditolak pada status {$status}.",
            ])
            ->assertRedirect(route('lamaran.undangan.masuk'));

        $this->assertSame(StatusUndanganLowongan::DITOLAK, $undangan->fresh()->status);
        $this->assertSame("Ditolak pada status {$status}.", $undangan->fresh()->alasan_tolak);
    }

    public function test_freelancer_with_revoked_verification_or_inactive_account_cannot_respond_to_invitation(): void
    {
        $undangan = $this->createInvitation();

        foreach (['Belum Terverifikasi', 'Menunggu', 'Rejected'] as $status) {
            $this->freelancerProfile->update(['status_verifikasi' => $status]);

            $this->actingAs($this->freelancerUser->fresh())
                ->post(route('lamaran.undangan.terima', $undangan))
                ->assertForbidden();

            $this->actingAs($this->freelancerUser->fresh())
                ->post(route('lamaran.undangan.tolak', $undangan), ['alasan_tolak' => 'Tidak valid.'])
                ->assertForbidden();
        }

        $this->freelancerProfile->update(['status_verifikasi' => 'Approved']);
        $this->freelancerUser->update(['status' => StatusAkun::NONAKTIF]);

        $this->actingAs($this->freelancerUser->fresh())
            ->post(route('lamaran.undangan.terima', $undangan))
            ->assertForbidden();

        $this->assertSame(StatusUndanganLowongan::MENUNGGU, $undangan->fresh()->status);
    }

    public function test_unrelated_freelancer_and_non_freelancer_cannot_decline_or_accept_invitation(): void
    {
        $undangan = $this->createInvitation();
        $this->post(route('lamaran.undangan.tolak', $undangan))->assertRedirect(route('login'));

        $unrelatedUser = User::factory()->create(['role' => Role::FREELANCER]);
        $this->createFreelancerProfile($unrelatedUser);

        $this->actingAs($unrelatedUser)
            ->post(route('lamaran.undangan.tolak', $undangan), ['alasan_tolak' => 'Bukan pemilik.'])
            ->assertForbidden();

        $this->actingAs($this->klienUser)
            ->post(route('lamaran.undangan.terima', $undangan))
            ->assertForbidden();

        $admin = User::factory()->create(['role' => Role::ADMIN]);
        $this->actingAs($admin)
            ->post(route('lamaran.undangan.tolak', $undangan))
            ->assertForbidden();

        $this->get(route('lamaran.undangan.terima', $undangan))->assertMethodNotAllowed();

        $this->assertSame(StatusUndanganLowongan::MENUNGGU, $undangan->fresh()->status);
    }

    /**
     * @return array<string, array{0: StatusUndanganLowongan}>
     */
    public static function nonPendingInvitationStatusesProvider(): array
    {
        return [
            'diterima' => [StatusUndanganLowongan::DITERIMA],
            'ditolak' => [StatusUndanganLowongan::DITOLAK],
            'dibatalkan' => [StatusUndanganLowongan::DIBATALKAN],
        ];
    }

    #[DataProvider('nonPendingInvitationStatusesProvider')]
    public function test_non_pending_invitation_cannot_be_accepted_or_declined(StatusUndanganLowongan $status): void
    {
        $undangan = $this->createInvitation();
        $undangan->update([
            'status' => $status,
            'waktu_respons' => now(),
        ]);

        $this->actingAs($this->freelancerUser)
            ->post(route('lamaran.undangan.terima', $undangan))
            ->assertForbidden();

        $this->actingAs($this->freelancerUser)
            ->post(route('lamaran.undangan.tolak', $undangan), ['alasan_tolak' => 'Sudah final.'])
            ->assertForbidden();

        $this->assertSame($status, $undangan->fresh()->status);
    }

    private function createInvitation(): UndanganLowongan
    {
        return $this->app->make(UndanganLowonganService::class)->kirim(
            $this->klienProfileId,
            $this->lowonganId,
            (int) $this->freelancerProfile->getKey(),
            'Undangan dari klien pemilik.',
            (int) $this->klienUser->getKey()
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

    private function createFreelancerProfile(User $user): FreelancerProfile
    {
        return FreelancerProfile::create([
            'user_id' => $user->getKey(),
            'bio' => 'Bio Freelancer Pengujian',
            'status_verifikasi' => 'Terverifikasi',
            'jalur_verifikasi' => 'Portfolio',
            'total_bulan_pengalaman' => 12,
        ]);
    }

    private function createLowongan(int $klienProfileId, int $kategoriId): int
    {
        return DB::table('lowongan')->insertGetId([
            'klien_profile_id' => $klienProfileId,
            'kategori_id' => $kategoriId,
            'mode' => 'Freelance',
            'judul' => 'Lowongan Pengujian',
            'deskripsi' => 'Lowongan untuk pengujian invitation controller.',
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
