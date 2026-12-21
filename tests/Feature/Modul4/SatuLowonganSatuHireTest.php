<?php

declare(strict_types=1);

namespace Tests\Feature\Modul4;

use App\Models\User;
use App\Modules\Lamaran\Enums\StatusLamaran;
use App\Modules\Lamaran\Models\Lamaran;
use App\Modules\Lamaran\Models\UndanganLowongan;
use App\Modules\Lamaran\Services\SeleksiPelamarService;
use App\Modules\Lowongan\Enums\ModeLowongan;
use App\Modules\Lowongan\Enums\StatusLowongan;
use App\Modules\Lowongan\Models\KategoriKeahlian;
use App\Modules\Lowongan\Models\Lowongan;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use Database\Seeders\PengaturanSistemSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

/**
 * Aturan bisnis "satu lowongan hanya untuk satu Freelancer" pada jalur seleksi (M4-03)
 * dan konfirmasi penerimaan (M4-04).
 */
class SatuLowonganSatuHireTest extends TestCase
{
    use RefreshDatabase;

    private User $klien;

    private KlienProfile $klienProfile;

    private KategoriKeahlian $kategori;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->seed(PengaturanSistemSeeder::class);

        $this->klien = User::factory()->create(['role' => Role::KLIEN]);
        $this->klienProfile = KlienProfile::create([
            'user_id' => $this->klien->id,
            'nama_organisasi' => 'Klien Satu Hire',
        ]);
        $this->kategori = KategoriKeahlian::create([
            'nama' => 'Kategori Satu Hire',
            'aktif' => true,
        ]);
    }

    public function test_lamaran_kedua_tidak_dapat_diterima_pada_lowongan_yang_sama(): void
    {
        $lowongan = $this->buatLowongan();
        $pertama = $this->buatLamaran($lowongan, StatusLamaran::DIKIRIM);
        $kedua = $this->buatLamaran($lowongan, StatusLamaran::DIKIRIM);

        $this->actingAs($this->klien)
            ->patch(route('lamaran.pelamar.status', [
                'lowonganId' => $lowongan->id,
                'lamaran' => $pertama->getKey(),
            ]), ['status' => StatusLamaran::ACCEPTED->value])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $this->actingAs($this->klien)
            ->patch(route('lamaran.pelamar.status', [
                'lowonganId' => $lowongan->id,
                'lamaran' => $kedua->getKey(),
            ]), ['status' => StatusLamaran::ACCEPTED->value])
            ->assertSessionHasErrors([
                'status' => 'Lowongan ini sudah memiliki kandidat yang diterima. Satu lowongan hanya untuk satu Freelancer.',
            ]);

        $this->assertSame(StatusLamaran::ACCEPTED, $pertama->fresh()->status);
        $this->assertSame(StatusLamaran::DIKIRIM, $kedua->fresh()->status);
        $this->assertSame(1, Lamaran::query()
            ->where('lowongan_id', $lowongan->id)
            ->where('status', StatusLamaran::ACCEPTED)
            ->count());

        // Jalur service langsung juga menolak dengan kunci validasi yang sama.
        try {
            app(SeleksiPelamarService::class)->ubahStatus($kedua, StatusLamaran::ACCEPTED, (int) $this->klien->id);
            $this->fail('Lamaran kedua seharusnya ditolak karena lowongan sudah punya kandidat diterima.');
        } catch (ValidationException $exception) {
            $this->assertSame(
                ['Lowongan ini sudah memiliki kandidat yang diterima. Satu lowongan hanya untuk satu Freelancer.'],
                $exception->errors()['status']
            );
        }

        $this->assertSame(StatusLamaran::DIKIRIM, $kedua->fresh()->status);
        $this->assertSame(1, Lamaran::query()
            ->where('lowongan_id', $lowongan->id)
            ->where('status', StatusLamaran::ACCEPTED)
            ->count());
    }

    public function test_konfirmasi_ditolak_bila_lowongan_sudah_tidak_aktif(): void
    {
        $lowongan = $this->buatLowongan(mode: ModeLowongan::KARIER);
        $lamaran = $this->buatLamaran($lowongan);
        $lowongan->update(['status' => StatusLowongan::DITUTUP]);

        $this->konfirmasi($lamaran)
            ->assertSessionHasErrors([
                'lamaran' => 'Lowongan sudah tidak aktif. Konfirmasi penerimaan tidak dapat diproses.',
            ]);

        $this->assertSame(StatusLamaran::ACCEPTED, $lamaran->fresh()->status);
        $this->assertNull($lamaran->fresh()->waktu_konfirmasi);
        $this->assertDatabaseCount('proyek', 0);
        $this->assertDatabaseMissing('log_aktivitas', [
            'aksi' => 'KONFIRMASI_LAMARAN_KARIER',
            'entitas_id' => $lamaran->getKey(),
        ]);
    }

    public function test_konfirmasi_ditolak_bila_lowongan_sudah_dihapus_lembut(): void
    {
        $lowongan = $this->buatLowongan(mode: ModeLowongan::FREELANCE);
        $lamaran = $this->buatLamaran($lowongan);
        $lowongan->delete();

        $this->assertSoftDeleted('lowongan', ['id' => $lowongan->id]);

        $this->konfirmasi($lamaran)
            ->assertSessionHasErrors([
                'lamaran' => 'Lowongan sudah tidak aktif. Konfirmasi penerimaan tidak dapat diproses.',
            ]);

        $this->assertSame(StatusLamaran::ACCEPTED, $lamaran->fresh()->status);
        $this->assertNull($lamaran->fresh()->waktu_konfirmasi);
        $this->assertDatabaseCount('proyek', 0);
        $this->assertDatabaseCount('invoice', 0);
    }

    public function test_konfirmasi_ditolak_bila_lowongan_sudah_memiliki_proyek(): void
    {
        $lowongan = $this->buatLowongan(mode: ModeLowongan::FREELANCE);
        $lamaranLain = $this->buatLamaran($lowongan);
        $lamaran = $this->buatLamaran($lowongan);

        Proyek::create([
            'lamaran_id' => $lamaranLain->getKey(),
            'klien_profile_id' => $this->klienProfile->id,
            'freelancer_profile_id' => $lamaranLain->freelancer_profile_id,
            'status' => StatusProyek::MENUNGGU_PENDANAAN,
            'harga_disepakati' => '250000.00',
        ]);

        $this->konfirmasi($lamaran)
            ->assertSessionHasErrors([
                'lamaran' => 'Lowongan ini sudah memiliki proyek dari kandidat lain. Satu lowongan hanya untuk satu Freelancer.',
            ]);

        $this->assertSame(StatusLamaran::ACCEPTED, $lamaran->fresh()->status);
        $this->assertNull($lamaran->fresh()->waktu_konfirmasi);
        $this->assertDatabaseCount('proyek', 1);
        $this->assertDatabaseMissing('proyek', ['lamaran_id' => $lamaran->getKey()]);
        $this->assertDatabaseCount('invoice', 0);
    }

    public function test_lamaran_tidak_dapat_diterima_pada_lowongan_yang_sudah_ditutup(): void
    {
        $lowongan = $this->buatLowongan();
        $lamaran = $this->buatLamaran($lowongan, StatusLamaran::DIKIRIM);
        $lowongan->update(['status' => StatusLowongan::DITUTUP]);

        $this->actingAs($this->klien)
            ->patch(route('lamaran.pelamar.status', [
                'lowonganId' => $lowongan->id,
                'lamaran' => $lamaran->getKey(),
            ]), ['status' => StatusLamaran::ACCEPTED->value])
            ->assertSessionHasErrors([
                'status' => 'Lowongan sudah tidak aktif sehingga kandidat tidak dapat diterima.',
            ]);

        $this->assertSame(StatusLamaran::DIKIRIM, $lamaran->fresh()->status);
    }

    public function test_proyek_dibatalkan_membebaskan_lamaran_dan_lowongan(): void
    {
        $lowongan = $this->buatLowongan(mode: ModeLowongan::FREELANCE);
        $pertama = $this->buatLamaran($lowongan);
        $this->konfirmasi($pertama)->assertSessionHasNoErrors();

        $invoice = Invoice::query()->sole();
        $this->assertSame(StatusProyek::MENUNGGU_PENDANAAN, Proyek::query()->sole()->status);

        $this->actingAs($this->klien)
            ->patch(route('tagihan.batal', $invoice), ['konfirmasi' => true])
            ->assertSessionHasNoErrors();

        $this->assertSame(StatusLamaran::DITUTUP, $pertama->fresh()->status);
        $this->assertSame(StatusProyek::DIBATALKAN, Proyek::query()->sole()->status);

        $kedua = $this->buatLamaran($lowongan, StatusLamaran::DIKIRIM);
        $this->actingAs($this->klien)
            ->patch(route('lamaran.pelamar.status', [
                'lowonganId' => $lowongan->id,
                'lamaran' => $kedua->getKey(),
            ]), ['status' => StatusLamaran::ACCEPTED->value])
            ->assertSessionHasNoErrors();

        $this->assertSame(StatusLamaran::ACCEPTED, $kedua->fresh()->status);
    }

    public function test_undangan_ditolak_bila_lowongan_sudah_memiliki_kandidat_diterima(): void
    {
        $lowongan = $this->buatLowongan();
        $this->buatLamaran($lowongan); // sudah Accepted
        $profilBaru = $this->buatFreelancerProfile();

        $this->actingAs($this->klien)
            ->post(route('lamaran.undangan.store'), [
                'lowongan_id' => $lowongan->id,
                'freelancer_profile_id' => $profilBaru->getKey(),
                'pesan' => 'Silakan melamar pada lowongan ini.',
            ])
            ->assertSessionHasErrors([
                'lowongan_id' => 'Lowongan ini sudah memiliki kandidat yang diterima.',
            ]);

        $this->assertDatabaseCount('undangan_lowongan', 0);
    }

    public function test_undangan_tidak_dapat_diterima_bila_lowongan_sudah_memiliki_kandidat_diterima(): void
    {
        $lowongan = $this->buatLowongan();
        $profilBaru = $this->buatFreelancerProfile();

        $this->actingAs($this->klien)
            ->post(route('lamaran.undangan.store'), [
                'lowongan_id' => $lowongan->id,
                'freelancer_profile_id' => $profilBaru->getKey(),
                'pesan' => 'Silakan melamar pada lowongan ini.',
            ])
            ->assertSessionHasNoErrors();

        $undangan = UndanganLowongan::query()->sole();
        $this->buatLamaran($lowongan); // kandidat lain sudah Accepted

        $this->actingAs($profilBaru->user)
            ->post(route('lamaran.undangan.terima', $undangan))
            ->assertSessionHasErrors([
                'undangan' => 'Lowongan ini sudah memiliki kandidat yang diterima.',
            ]);

        $this->assertSame('Menunggu', $undangan->fresh()->status->value);
    }

    private function buatFreelancerProfile(): FreelancerProfile
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);

        return FreelancerProfile::create([
            'user_id' => $user->getKey(),
            'status_verifikasi' => 'Terverifikasi',
            'jalur_verifikasi' => 'Portfolio',
            'total_bulan_pengalaman' => 12,
        ]);
    }

    private function konfirmasi(Lamaran $lamaran)
    {
        return $this->actingAs($lamaran->freelancerProfile->user)
            ->post(route('lamaran.konfirmasi', $lamaran));
    }

    private function buatLowongan(
        ModeLowongan $mode = ModeLowongan::KARIER,
        StatusLowongan $status = StatusLowongan::AKTIF
    ): Lowongan {
        return Lowongan::create([
            'klien_profile_id' => $this->klienProfile->id,
            'kategori_id' => $this->kategori->id,
            'mode' => $mode,
            'judul' => 'Lowongan Satu Hire',
            'deskripsi' => 'Lowongan untuk pengujian aturan satu lowongan satu hire.',
            'anggaran_min' => '100000.00',
            'anggaran_maks' => '500000.00',
            'tenggat' => now()->addMonth()->toDateString(),
            'status' => $status,
            'waktu_terbit' => $status === StatusLowongan::AKTIF ? now() : null,
        ]);
    }

    private function buatLamaran(
        Lowongan $lowongan,
        StatusLamaran $status = StatusLamaran::ACCEPTED
    ): Lamaran {
        $freelancerUser = User::factory()->create(['role' => Role::FREELANCER]);
        $profil = FreelancerProfile::create([
            'user_id' => $freelancerUser->getKey(),
            'status_verifikasi' => 'Terverifikasi',
            'jalur_verifikasi' => 'Portfolio',
            'total_bulan_pengalaman' => 12,
        ]);

        return Lamaran::create([
            'lowongan_id' => $lowongan->id,
            'freelancer_profile_id' => $profil->getKey(),
            'proposal' => 'Proposal pengujian aturan satu lowongan satu hire.',
            'penawaran_harga' => '250000.00',
            'estimasi_hari' => 5,
            'status' => $status,
            'waktu_diterima' => $status === StatusLamaran::ACCEPTED ? now() : null,
        ]);
    }
}
