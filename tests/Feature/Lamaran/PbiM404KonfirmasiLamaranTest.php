<?php

declare(strict_types=1);

namespace Tests\Feature\Lamaran;

use App\Models\User;
use App\Modules\Lamaran\Enums\StatusLamaran;
use App\Modules\Lamaran\Models\Lamaran;
use App\Modules\Lamaran\Services\KonfirmasiLamaranService;
use App\Modules\Lamaran\Services\PenerbitanTagihanGateway;
use App\Modules\Pembayaran\Enums\StatusInvoice;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PbiM404KonfirmasiLamaranTest extends TestCase
{
    use RefreshDatabase;

    private User $klienUser;

    private int $klienProfileId;

    private int $kategoriId;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();

        $this->klienUser = User::factory()->create(['role' => Role::KLIEN]);
        $this->klienProfileId = DB::table('klien_profiles')->insertGetId([
            'user_id' => $this->klienUser->getKey(),
            'nama_organisasi' => 'Klien Konfirmasi',
            'jenis' => 'UMKM',
            'alamat' => 'Alamat Pengujian',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        $this->kategoriId = DB::table('kategori_keahlian')->insertGetId([
            'nama' => 'Kategori Konfirmasi',
            'aktif' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        DB::table('pengaturan_sistem')->insert([
            'kunci' => 'batas_konfirmasi_lamaran_hari',
            'nilai' => '2',
            'tipe' => 'hari',
            'deskripsi' => 'Batas uji konfirmasi',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function test_client_acceptance_records_the_acceptance_timestamp(): void
    {
        $lamaran = $this->createLamaran(status: StatusLamaran::DIKIRIM);
        Carbon::setTestNow('2026-12-11 10:00:00');

        try {
            $this->actingAs($this->klienUser)
                ->patch(route('lamaran.pelamar.status', [
                    'lowonganId' => $lamaran->lowongan_id,
                    'lamaran' => $lamaran->getKey(),
                ]), ['status' => StatusLamaran::ACCEPTED->value])
                ->assertRedirect();

            $this->assertSame(
                '2026-12-11 10:00:00',
                $lamaran->fresh()->waktu_diterima?->toDateTimeString()
            );
            $log = DB::table('log_aktivitas')
                ->where('aksi', 'UBAH_STATUS_LAMARAN')
                ->where('entitas_id', $lamaran->getKey())
                ->first();
            $this->assertNotNull($log);
            $this->assertSame(
                $lamaran->fresh()->waktu_diterima?->toISOString(),
                json_decode($log->data_baru, true, flags: JSON_THROW_ON_ERROR)['waktu_diterima']
            );
        } finally {
            Carbon::setTestNow();
        }
    }

    public function test_freelancer_can_confirm_a_career_application_once(): void
    {
        $lamaran = $this->createLamaran(mode: 'Karier');
        Carbon::setTestNow('2026-12-11 10:00:00');

        try {
            $this->actingAs($lamaran->freelancerProfile->user)
                ->post(route('lamaran.konfirmasi', $lamaran))
                ->assertRedirect(route('lamaran.index'))
                ->assertSessionHas('success', 'Penerimaan lamaran berhasil dikonfirmasi.');

            $this->assertSame(StatusLamaran::ACCEPTED, $lamaran->fresh()->status);
            $this->assertSame(
                '2026-12-11 10:00:00',
                $lamaran->fresh()->waktu_konfirmasi?->toDateTimeString()
            );
            $this->assertDatabaseHas('log_aktivitas', [
                'aksi' => 'KONFIRMASI_LAMARAN_KARIER',
                'entitas_id' => $lamaran->getKey(),
            ]);

            $this->from(route('lamaran.index'))
                ->post(route('lamaran.konfirmasi', $lamaran))
                ->assertSessionHasErrors('lamaran');
        } finally {
            Carbon::setTestNow();
        }
    }

    public function test_freelancer_confirmation_creates_project_and_uses_test_gateway_for_invoice(): void
    {
        $lamaran = $this->createLamaran(mode: 'Freelance');
        $userId = (int) $lamaran->freelancerProfile->user->getKey();
        $gateway = \Mockery::mock(PenerbitanTagihanGateway::class);
        $gateway->shouldReceive('terbitkanUntukProyek')
            ->once()
            ->withArgs(fn (int $proyekId, int $aktorUserId): bool => $proyekId > 0 && $aktorUserId === $userId)
            ->andReturn(123);
        $this->app->instance(PenerbitanTagihanGateway::class, $gateway);

        Carbon::setTestNow('2026-12-11 10:00:00');

        try {
            $this->actingAs($lamaran->freelancerProfile->user)
                ->post(route('lamaran.konfirmasi', $lamaran))
                ->assertRedirect(route('lamaran.index'))
                ->assertSessionHas('success', 'Penerimaan lamaran berhasil dikonfirmasi.');

            $proyek = Proyek::query()->where('lamaran_id', $lamaran->getKey())->firstOrFail();
            $this->assertSame('Menunggu Pendanaan', $proyek->status->value);
            $this->assertSame('250000.00', $proyek->harga_disepakati);
            $this->assertSame(
                '2026-12-11 10:00:00',
                $lamaran->fresh()->waktu_konfirmasi?->toDateTimeString()
            );
            $this->assertDatabaseHas('log_aktivitas', [
                'aksi' => 'KONFIRMASI_LAMARAN_FREELANCE',
                'entitas_id' => $lamaran->getKey(),
            ]);
        } finally {
            Carbon::setTestNow();
        }
    }

    public function test_invoice_gateway_failure_rolls_back_project_and_confirmation(): void
    {
        $lamaran = $this->createLamaran(mode: 'Freelance');
        $gateway = \Mockery::mock(PenerbitanTagihanGateway::class);
        $gateway->shouldReceive('terbitkanUntukProyek')
            ->once()
            ->andThrow(new \RuntimeException('Test invoice provider failure.'));
        $this->app->instance(PenerbitanTagihanGateway::class, $gateway);

        try {
            app(KonfirmasiLamaranService::class)->konfirmasi(
                $lamaran,
                (int) $lamaran->freelancerProfile->user->getKey()
            );
            $this->fail('Expected the invoice provider failure to propagate.');
        } catch (\RuntimeException $exception) {
            $this->assertSame('Test invoice provider failure.', $exception->getMessage());
        }

        $this->assertSame(0, DB::table('proyek')->where('lamaran_id', $lamaran->getKey())->count());
        $this->assertSame(StatusLamaran::ACCEPTED, $lamaran->fresh()->status);
        $this->assertNull($lamaran->fresh()->waktu_konfirmasi);
        $this->assertDatabaseMissing('log_aktivitas', [
            'aksi' => 'KONFIRMASI_LAMARAN_FREELANCE',
            'entitas_id' => $lamaran->getKey(),
        ]);
    }

    public function test_application_index_includes_lowongan_mode_and_confirmation_timestamps(): void
    {
        $lamaran = $this->createLamaran(mode: 'Karier');

        $this->actingAs($lamaran->freelancerProfile->user)
            ->get(route('lamaran.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('lamaran/index', false)
                ->where('lamarans.data.0.lowongan.mode', 'Karier')
                ->has('lamarans.data.0.waktu_diterima')
                ->where('lamarans.data.0.waktu_konfirmasi', null));
    }

    public function test_freelancer_can_reject_an_accepted_application(): void
    {
        $lamaran = $this->createLamaran();

        $this->actingAs($lamaran->freelancerProfile->user)
            ->post(route('lamaran.tolak-konfirmasi', $lamaran))
            ->assertRedirect(route('lamaran.index'))
            ->assertSessionHas('success', 'Lamaran yang diterima telah ditutup.');

        $this->assertSame(StatusLamaran::DITUTUP, $lamaran->fresh()->status);
        $this->assertDatabaseHas('log_aktivitas', [
            'aksi' => 'TOLAK_KONFIRMASI_LAMARAN',
            'entitas_id' => $lamaran->getKey(),
        ]);
    }

    public function test_expired_confirmation_request_closes_the_application_without_creating_a_project(): void
    {
        Carbon::setTestNow('2026-12-11 10:00:00');

        try {
            $lamaran = $this->createLamaran(acceptedAt: now()->subDays(2));
            $this->actingAs($lamaran->freelancerProfile->user)
                ->post(route('lamaran.konfirmasi', $lamaran))
                ->assertRedirect(route('lamaran.index'))
                ->assertSessionHas('error', 'Batas waktu konfirmasi telah berakhir; lamaran ditutup.');

            $this->assertSame(StatusLamaran::DITUTUP, $lamaran->fresh()->status);
            $this->assertNull($lamaran->fresh()->waktu_konfirmasi);
            $this->assertSame(0, DB::table('proyek')->count());
        } finally {
            Carbon::setTestNow();
        }
    }

    public function test_expired_confirmation_command_closes_only_unconfirmed_accepted_applications(): void
    {
        Carbon::setTestNow('2026-12-11 10:00:00');

        try {
            $expired = $this->createLamaran(acceptedAt: now()->subDays(2));
            $active = $this->createLamaran(acceptedAt: now()->subDay());
            $confirmed = $this->createLamaran(acceptedAt: now()->subDays(2), confirmedAt: now()->subDay());

            $this->artisan('lamaran:tutup-konfirmasi-kedaluwarsa')
                ->expectsOutput('Lamaran kedaluwarsa ditutup: 1.')
                ->assertExitCode(0);
            $this->artisan('lamaran:tutup-konfirmasi-kedaluwarsa')
                ->expectsOutput('Lamaran kedaluwarsa ditutup: 0.')
                ->assertExitCode(0);

            $this->assertSame(StatusLamaran::DITUTUP, $expired->fresh()->status);
            $this->assertSame(StatusLamaran::ACCEPTED, $active->fresh()->status);
            $this->assertSame(StatusLamaran::ACCEPTED, $confirmed->fresh()->status);
        } finally {
            Carbon::setTestNow();
        }
    }

    public function test_freelance_confirmation_issues_one_invoice_and_deposit_activates_workspace(): void
    {
        $lamaran = $this->createLamaran(mode: 'Freelance');
        $this->aturEscrowUji();

        $this->actingAs($lamaran->freelancerProfile->user)
            ->post(route('lamaran.konfirmasi', $lamaran))
            ->assertRedirect(route('lamaran.index'))
            ->assertSessionHasNoErrors();
        $proyek = Proyek::query()->where('lamaran_id', $lamaran->id)->sole();
        $invoice = Invoice::query()->where('proyek_id', $proyek->id)->sole();
        $this->assertNotNull($lamaran->fresh()->waktu_konfirmasi);
        $this->assertSame(StatusProyek::MENUNGGU_PENDANAAN, $proyek->status);
        $this->assertSame(StatusInvoice::BELUM_DIBAYAR, $invoice->status);
        $this->assertSame('268750.00', $invoice->total);

        $this->post(route('lamaran.konfirmasi', $lamaran))->assertSessionHasErrors('lamaran');
        $this->assertDatabaseCount('proyek', 1);
        $this->assertDatabaseCount('invoice', 1);

        $this->actingAs($this->klienUser)->post(route('tagihan.setor', $invoice), ['konfirmasi' => true])
            ->assertSessionHasNoErrors();
        $this->assertSame(StatusInvoice::DANA_DITAHAN, $invoice->fresh()->status);
        $this->get(route('proyek.show', $proyek))
            ->assertInertia(fn (Assert $page) => $page->where('proyek.is_berjalan', true));
    }

    private function aturEscrowUji(): void
    {
        foreach ([
            'biaya_layanan_klien_persen' => ['7.50', 'persentase'],
            'biaya_layanan_freelancer_persen' => ['6.00', 'persentase'],
            'batas_setoran_escrow_hari' => ['3', 'hari'],
        ] as $kunci => [$nilai, $tipe]) {
            DB::table('pengaturan_sistem')->updateOrInsert(['kunci' => $kunci], ['nilai' => $nilai, 'tipe' => $tipe]);
        }
    }

    public function test_invalid_confirmation_configuration_fails_without_closing_the_application(): void
    {
        $lamaran = $this->createLamaran();
        DB::table('pengaturan_sistem')
            ->where('kunci', 'batas_konfirmasi_lamaran_hari')
            ->update(['nilai' => '0']);

        $this->from(route('lamaran.index'))
            ->actingAs($lamaran->freelancerProfile->user)
            ->post(route('lamaran.konfirmasi', $lamaran))
            ->assertSessionHasErrors('batas_konfirmasi_lamaran_hari');

        $this->assertSame(StatusLamaran::ACCEPTED, $lamaran->fresh()->status);
        $this->assertNull($lamaran->fresh()->waktu_konfirmasi);
    }

    public function test_another_freelancer_cannot_respond_to_the_application(): void
    {
        $lamaran = $this->createLamaran();
        $otherUser = User::factory()->create(['role' => Role::FREELANCER]);
        FreelancerProfile::create([
            'user_id' => $otherUser->getKey(),
            'status_verifikasi' => 'Terverifikasi',
            'jalur_verifikasi' => 'Portfolio',
            'total_bulan_pengalaman' => 12,
        ]);

        $this->actingAs($otherUser)
            ->post(route('lamaran.konfirmasi', $lamaran))
            ->assertForbidden();

        $this->assertSame(StatusLamaran::ACCEPTED, $lamaran->fresh()->status);
    }

    private function createLamaran(
        string $mode = 'Karier',
        ?\Illuminate\Support\Carbon $acceptedAt = null,
        ?\Illuminate\Support\Carbon $confirmedAt = null,
        StatusLamaran $status = StatusLamaran::ACCEPTED
    ): Lamaran {
        $freelancerUser = User::factory()->create(['role' => Role::FREELANCER]);
        $profile = FreelancerProfile::create([
            'user_id' => $freelancerUser->getKey(),
            'status_verifikasi' => 'Terverifikasi',
            'jalur_verifikasi' => 'Portfolio',
            'total_bulan_pengalaman' => 12,
        ]);
        $lowonganId = DB::table('lowongan')->insertGetId([
            'klien_profile_id' => $this->klienProfileId,
            'kategori_id' => $this->kategoriId,
            'mode' => $mode,
            'judul' => 'Lowongan Konfirmasi',
            'deskripsi' => 'Lowongan untuk pengujian konfirmasi.',
            'anggaran_min' => '100000.00',
            'anggaran_maks' => '500000.00',
            'tenggat' => now()->addMonth()->toDateString(),
            'status' => 'aktif',
            'waktu_terbit' => now(),
            'created_at' => now(),
            'updated_at' => now(),
            'deleted_at' => null,
        ]);

        return Lamaran::create([
            'lowongan_id' => $lowonganId,
            'freelancer_profile_id' => $profile->getKey(),
            'proposal' => 'Proposal pengujian konfirmasi.',
            'penawaran_harga' => '250000.00',
            'estimasi_hari' => 5,
            'status' => $status,
            'waktu_diterima' => $status === StatusLamaran::ACCEPTED ? ($acceptedAt ?? now()) : null,
            'waktu_konfirmasi' => $confirmedAt,
        ]);
    }
}
