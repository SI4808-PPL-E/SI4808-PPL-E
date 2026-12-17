<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Lamaran\Enums\StatusLamaran;
use App\Modules\Lamaran\Models\Lamaran;
use App\Modules\Lowongan\Enums\ModeLowongan;
use App\Modules\Lowongan\Enums\StatusLowongan;
use App\Modules\Lowongan\Models\KategoriKeahlian;
use App\Modules\Lowongan\Models\Lowongan;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Services\ProyekService;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\LogAktivitas;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class ProyekServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_bentuk_dari_lamaran_membuat_proyek_menunggu_pendanaan_dan_mencatat_status(): void
    {
        [$klienProfile, $freelancerProfile] = $this->buatProfil();
        $kategori = KategoriKeahlian::create(['nama' => 'Desain', 'aktif' => true]);
        $lowongan = Lowongan::create([
            'klien_profile_id' => $klienProfile->id,
            'kategori_id' => $kategori->id,
            'mode' => ModeLowongan::FREELANCE,
            'judul' => 'Desain identitas usaha',
            'deskripsi' => 'Desain identitas usaha baru.',
            'anggaran_min' => '1000000.00',
            'anggaran_maks' => '2000000.00',
            'tenggat' => now()->addWeek(),
            'status' => StatusLowongan::AKTIF,
        ]);
        $lamaran = Lamaran::create([
            'lowongan_id' => $lowongan->id,
            'freelancer_profile_id' => $freelancerProfile->id,
            'proposal' => 'Desain identitas dan panduan penggunaan.',
            'penawaran_harga' => '1500000.00',
            'estimasi_hari' => 5,
            'status' => StatusLamaran::ACCEPTED,
        ]);

        $proyek = app(ProyekService::class)->bentukDariLamaran(
            lamaranId: $lamaran->id,
            klienProfileId: $klienProfile->id,
            freelancerProfileId: $freelancerProfile->id,
            hargaDisepakati: '1500000.00',
        );

        $this->assertSame($lamaran->id, $proyek->lamaran_id);
        $this->assertSame(StatusProyek::MENUNGGU_PENDANAAN, $proyek->status);
        $this->assertNull($proyek->tgl_mulai);
        $this->assertDatabaseHas('log_aktivitas', [
            'aksi' => 'TRANSISI_STATUS_PROYEK',
            'entitas_id' => $proyek->id,
        ]);
    }

    public function test_aktifkan_mengubah_menunggu_pendanaan_menjadi_berjalan(): void
    {
        $proyek = $this->buatProyek(StatusProyek::MENUNGGU_PENDANAAN);

        $hasil = app(ProyekService::class)->aktifkan($proyek);

        $this->assertSame(StatusProyek::BERJALAN, $hasil->status);
        $this->assertNotNull($hasil->tgl_mulai);
        $this->assertTransisiTercatat(StatusProyek::MENUNGGU_PENDANAAN, StatusProyek::BERJALAN);
    }

    public function test_batalkan_mengubah_menunggu_pendanaan_menjadi_dibatalkan(): void
    {
        $proyek = $this->buatProyek(StatusProyek::MENUNGGU_PENDANAAN);

        $hasil = app(ProyekService::class)->batalkan($proyek, 'Lamaran dibatalkan oleh klien.');

        $this->assertSame(StatusProyek::DIBATALKAN, $hasil->status);
        $this->assertNotNull($hasil->dibatalkan_at);
        $this->assertSame('Lamaran dibatalkan oleh klien.', $hasil->alasan_batal);
        $this->assertTransisiTercatat(StatusProyek::MENUNGGU_PENDANAAN, StatusProyek::DIBATALKAN);
    }

    public function test_hentikan_mengubah_berjalan_menjadi_dihentikan(): void
    {
        $proyek = $this->buatProyek(StatusProyek::BERJALAN);

        $hasil = app(ProyekService::class)->hentikan($proyek);

        $this->assertSame(StatusProyek::DIHENTIKAN, $hasil->status);
        $this->assertTransisiTercatat(StatusProyek::BERJALAN, StatusProyek::DIHENTIKAN);
    }

    public function test_aktifkan_menolak_status_selain_menunggu_pendanaan(): void
    {
        $this->expectException(ValidationException::class);

        app(ProyekService::class)->aktifkan($this->buatProyek(StatusProyek::BERJALAN));
    }

    public function test_batalkan_menolak_status_selain_menunggu_pendanaan(): void
    {
        $this->expectException(ValidationException::class);

        app(ProyekService::class)->batalkan($this->buatProyek(StatusProyek::BERJALAN), 'Tidak dilanjutkan.');
    }

    public function test_hentikan_menolak_status_selain_berjalan(): void
    {
        $this->expectException(ValidationException::class);

        app(ProyekService::class)->hentikan($this->buatProyek(StatusProyek::DIBATALKAN));
    }

    /**
     * @return array{0: KlienProfile, 1: FreelancerProfile}
     */
    private function buatProfil(): array
    {
        $klienProfile = KlienProfile::create([
            'user_id' => User::factory()->create(['role' => Role::KLIEN])->id,
            'nama_organisasi' => 'Klien Uji',
            'jenis' => 'UMKM',
            'alamat' => 'Jl. Uji No. 1',
        ]);
        $freelancerProfile = FreelancerProfile::create([
            'user_id' => User::factory()->create(['role' => Role::FREELANCER])->id,
            'bio' => 'Freelancer Uji',
            'total_bulan_pengalaman' => 12,
        ]);

        return [$klienProfile, $freelancerProfile];
    }

    private function buatProyek(StatusProyek $status): Proyek
    {
        [$klienProfile, $freelancerProfile] = $this->buatProfil();

        return Proyek::create([
            'klien_profile_id' => $klienProfile->id,
            'freelancer_profile_id' => $freelancerProfile->id,
            'status' => $status,
            'harga_disepakati' => '1500000.00',
        ]);
    }

    private function assertTransisiTercatat(StatusProyek $statusLama, StatusProyek $statusBaru): void
    {
        $log = LogAktivitas::query()
            ->where('aksi', 'TRANSISI_STATUS_PROYEK')
            ->latest('id')
            ->firstOrFail();

        $this->assertSame(['status' => $statusLama->value], $log->data_lama);
        $this->assertSame(['status' => $statusBaru->value], $log->data_baru);
    }
}
