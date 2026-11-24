<?php

declare(strict_types=1);

namespace Tests\Feature\Lowongan;

use App\Models\User;
use App\Modules\Lamaran\Enums\StatusLamaran;
use App\Modules\Lamaran\Models\Lamaran;
use App\Modules\Lowongan\Enums\ModeLowongan;
use App\Modules\Lowongan\Enums\StatusLowongan;
use App\Modules\Lowongan\Models\KategoriKeahlian;
use App\Modules\Lowongan\Models\Lowongan;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use Carbon\Carbon;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PbiM302PengelolaanLowonganTest extends TestCase
{
    use RefreshDatabase;

    private User $klienUserA;

    private KlienProfile $klienProfileA;

    private User $klienUserB;

    private KlienProfile $klienProfileB;

    private User $freelancerUser;

    private FreelancerProfile $freelancerProfile;

    private KategoriKeahlian $kategori;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutMiddleware(ValidateCsrfToken::class);

        $this->kategori = KategoriKeahlian::create([
            'nama' => 'Pengembangan Web',
            'aktif' => true,
        ]);

        // Klien A
        $this->klienUserA = User::factory()->create([
            'name' => 'Klien UMKM A',
            'role' => Role::KLIEN,
        ]);

        $this->klienProfileA = KlienProfile::create([
            'user_id' => $this->klienUserA->id,
            'nama_organisasi' => 'Toko Kopi Sejahtera',
            'jenis' => 'UMKM',
            'alamat' => 'Bandung',
        ]);

        // Klien B
        $this->klienUserB = User::factory()->create([
            'name' => 'Klien UMKM B',
            'role' => Role::KLIEN,
        ]);

        $this->klienProfileB = KlienProfile::create([
            'user_id' => $this->klienUserB->id,
            'nama_organisasi' => 'Batik Nusantara',
            'jenis' => 'UMKM',
            'alamat' => 'Yogyakarta',
        ]);

        // Freelancer
        $this->freelancerUser = User::factory()->create([
            'name' => 'Budi Freelancer',
            'role' => Role::FREELANCER,
        ]);

        $this->freelancerProfile = FreelancerProfile::create([
            'user_id' => $this->freelancerUser->id,
            'ringkasan_bio' => 'Web developer berpengalaman',
        ]);
    }

    public function test_tamu_dan_freelancer_ditolak_akses_halaman_kelola_lowongan(): void
    {
        // Tamu dialihkan ke login
        $guestResponse = $this->get(route('lowongan.manage'));
        $guestResponse->assertRedirect(route('login'));

        // Freelancer mendapat 403 Forbidden
        $freelancerResponse = $this->actingAs($this->freelancerUser)->get(route('lowongan.manage'));
        $freelancerResponse->assertStatus(403);
    }

    public function test_klien_melihat_daftar_lowongan_milik_sendiri_dan_tidak_melihat_lowongan_klien_lain(): void
    {
        // Lowongan Klien A
        $lowonganA1 = Lowongan::create([
            'klien_profile_id' => $this->klienProfileA->id,
            'kategori_id' => $this->kategori->id,
            'mode' => ModeLowongan::FREELANCE,
            'judul' => 'Lowongan Desain Toko Kopi',
            'deskripsi' => 'Deskripsi lowongan A1',
            'anggaran_min' => 1000000,
            'anggaran_maks' => 2000000,
            'tenggat' => Carbon::now()->addDays(7),
            'status' => StatusLowongan::AKTIF,
            'waktu_terbit' => now(),
        ]);

        $lowonganA2 = Lowongan::create([
            'klien_profile_id' => $this->klienProfileA->id,
            'kategori_id' => $this->kategori->id,
            'mode' => ModeLowongan::KARIER,
            'judul' => 'Draf Magang Barista IT',
            'deskripsi' => 'Deskripsi lowongan A2 draf',
            'anggaran_min' => 1500000,
            'anggaran_maks' => 2500000,
            'tenggat' => Carbon::now()->addDays(14),
            'status' => StatusLowongan::DRAF,
            'waktu_terbit' => null,
        ]);

        // Lowongan Klien B
        $lowonganB1 = Lowongan::create([
            'klien_profile_id' => $this->klienProfileB->id,
            'kategori_id' => $this->kategori->id,
            'mode' => ModeLowongan::FREELANCE,
            'judul' => 'Lowongan Batik Klien B',
            'deskripsi' => 'Deskripsi lowongan B1',
            'anggaran_min' => 3000000,
            'anggaran_maks' => 4000000,
            'tenggat' => Carbon::now()->addDays(5),
            'status' => StatusLowongan::AKTIF,
            'waktu_terbit' => now(),
        ]);

        $response = $this->actingAs($this->klienUserA)->get(route('lowongan.manage'));
        $response->assertStatus(200);

        // Pastikan props lowonganList hanya membawa lowongan A
        $response->assertInertia(fn ($page) => $page
            ->component('lowongan/kelola')
            ->has('lowonganList.data', 2)
            ->where('lowonganList.data.0.judul', fn ($j) => in_array($j, ['Lowongan Desain Toko Kopi', 'Draf Magang Barista IT'], true))
        );
    }

    public function test_klien_berhasil_mengubah_detail_lowongan_saat_belum_ada_pelamar(): void
    {
        $lowongan = Lowongan::create([
            'klien_profile_id' => $this->klienProfileA->id,
            'kategori_id' => $this->kategori->id,
            'mode' => ModeLowongan::FREELANCE,
            'judul' => 'Judul Sebelum Diubah',
            'deskripsi' => 'Deskripsi awal yang panjang sebelum diedit.',
            'anggaran_min' => 1000000,
            'anggaran_maks' => 2000000,
            'tenggat' => Carbon::now()->addDays(5)->format('Y-m-d'),
            'status' => StatusLowongan::AKTIF,
            'waktu_terbit' => now(),
        ]);

        $payload = [
            'mode' => 'Freelance',
            'kategori_id' => $this->kategori->id,
            'judul' => 'Judul Baru Setelah Diubah',
            'deskripsi' => 'Deskripsi baru yang telah diperbaiki secara lengkap.',
            'anggaran_min' => '1200000',
            'anggaran_maks' => '2200000',
            'tenggat' => Carbon::now()->addDays(10)->format('Y-m-d'),
            'action' => 'update',
        ];

        $response = $this->actingAs($this->klienUserA)
            ->put(route('lowongan.update', $lowongan->id), $payload);

        $response->assertRedirect(route('lowongan.manage'));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('lowongan', [
            'id' => $lowongan->id,
            'judul' => 'Judul Baru Setelah Diubah',
            'anggaran_min' => '1200000.00',
            'anggaran_maks' => '2200000.00',
        ]);

        $this->assertDatabaseHas('log_aktivitas', [
            'user_id' => $this->klienUserA->id,
            'aksi' => 'mengubah_detail_lowongan',
        ]);
    }

    public function test_sistem_menolak_update_detail_lowongan_jika_sudah_ada_pelamar(): void
    {
        $lowongan = Lowongan::create([
            'klien_profile_id' => $this->klienProfileA->id,
            'kategori_id' => $this->kategori->id,
            'mode' => ModeLowongan::FREELANCE,
            'judul' => 'Lowongan Terkunci Pelamar',
            'deskripsi' => 'Deskripsi lowongan yang sudah memiliki pelamar aktif.',
            'anggaran_min' => 1000000,
            'anggaran_maks' => 2000000,
            'tenggat' => Carbon::now()->addDays(5)->format('Y-m-d'),
            'status' => StatusLowongan::AKTIF,
            'waktu_terbit' => now(),
        ]);

        // Tambah pelamar ke lowongan
        Lamaran::create([
            'lowongan_id' => $lowongan->id,
            'freelancer_profile_id' => $this->freelancerProfile->id,
            'proposal' => 'Saya ingin mengerjakan proyek ini.',
            'penawaran_harga' => 1500000,
            'estimasi_hari' => 7,
            'status' => 'Dikirim',
        ]);

        $payload = [
            'mode' => 'Freelance',
            'kategori_id' => $this->kategori->id,
            'judul' => 'Mencoba Mengubah Judul Saat Sudah Ada Pelamar',
            'deskripsi' => 'Deskripsi baru percobaan.',
            'anggaran_min' => '1500000',
            'anggaran_maks' => '2500000',
            'tenggat' => Carbon::now()->addDays(12)->format('Y-m-d'),
            'action' => 'update',
        ];

        $response = $this->actingAs($this->klienUserA)
            ->put(route('lowongan.update', $lowongan->id), $payload);

        $response->assertSessionHasErrors(['lowongan']);

        // Data judul di database tidak boleh berubah
        $this->assertDatabaseHas('lowongan', [
            'id' => $lowongan->id,
            'judul' => 'Lowongan Terkunci Pelamar',
        ]);
    }

    public function test_klien_berhasil_menutup_lowongan_aktif(): void
    {
        $lowongan = Lowongan::create([
            'klien_profile_id' => $this->klienProfileA->id,
            'kategori_id' => $this->kategori->id,
            'mode' => ModeLowongan::FREELANCE,
            'judul' => 'Lowongan Akan Ditutup',
            'deskripsi' => 'Deskripsi lowongan aktif.',
            'anggaran_min' => 1000000,
            'anggaran_maks' => 2000000,
            'tenggat' => Carbon::now()->addDays(5),
            'status' => StatusLowongan::AKTIF,
            'waktu_terbit' => now(),
        ]);

        $response = $this->actingAs($this->klienUserA)
            ->post(route('lowongan.close', $lowongan->id));

        $response->assertSessionHas('success');

        $this->assertDatabaseHas('lowongan', [
            'id' => $lowongan->id,
            'status' => StatusLowongan::DITUTUP->value,
        ]);

        $this->assertDatabaseHas('log_aktivitas', [
            'user_id' => $this->klienUserA->id,
            'aksi' => 'menutup_lowongan',
        ]);
    }

    public function test_sistem_menolak_penutupan_lowongan_yang_tidak_aktif(): void
    {
        $lowongan = Lowongan::create([
            'klien_profile_id' => $this->klienProfileA->id,
            'kategori_id' => $this->kategori->id,
            'mode' => ModeLowongan::FREELANCE,
            'judul' => 'Lowongan Draf Bukan Aktif',
            'deskripsi' => 'Deskripsi lowongan draf.',
            'anggaran_min' => 1000000,
            'anggaran_maks' => 2000000,
            'tenggat' => Carbon::now()->addDays(5),
            'status' => StatusLowongan::DRAF,
            'waktu_terbit' => null,
        ]);

        $response = $this->actingAs($this->klienUserA)
            ->post(route('lowongan.close', $lowongan->id));

        $response->assertSessionHasErrors(['lowongan']);
    }

    public function test_klien_berhasil_membatalkan_lowongan(): void
    {
        $lowongan = Lowongan::create([
            'klien_profile_id' => $this->klienProfileA->id,
            'kategori_id' => $this->kategori->id,
            'mode' => ModeLowongan::FREELANCE,
            'judul' => 'Lowongan Akan Dibatalkan',
            'deskripsi' => 'Deskripsi lowongan.',
            'anggaran_min' => 1000000,
            'anggaran_maks' => 2000000,
            'tenggat' => Carbon::now()->addDays(5),
            'status' => StatusLowongan::AKTIF,
            'waktu_terbit' => now(),
        ]);

        $response = $this->actingAs($this->klienUserA)
            ->post(route('lowongan.cancel', $lowongan->id));

        $response->assertSessionHas('success');

        $this->assertDatabaseHas('lowongan', [
            'id' => $lowongan->id,
            'status' => StatusLowongan::DIBATALKAN->value,
        ]);

        $this->assertDatabaseHas('log_aktivitas', [
            'user_id' => $this->klienUserA->id,
            'aksi' => 'membatalkan_lowongan',
        ]);
    }

    public function test_klien_berhasil_soft_delete_lowongan_yang_belum_jadi_proyek(): void
    {
        $lowongan = Lowongan::create([
            'klien_profile_id' => $this->klienProfileA->id,
            'kategori_id' => $this->kategori->id,
            'mode' => ModeLowongan::FREELANCE,
            'judul' => 'Lowongan Akan Dihapus',
            'deskripsi' => 'Deskripsi lowongan siap hapus.',
            'anggaran_min' => 1000000,
            'anggaran_maks' => 2000000,
            'tenggat' => Carbon::now()->addDays(5),
            'status' => StatusLowongan::AKTIF,
            'waktu_terbit' => now(),
        ]);

        $response = $this->actingAs($this->klienUserA)
            ->delete(route('lowongan.destroy', $lowongan->id));

        $response->assertRedirect(route('lowongan.manage'));
        $response->assertSessionHas('success');

        // Pastikan terhapus secara soft delete
        $this->assertSoftDeleted('lowongan', [
            'id' => $lowongan->id,
        ]);

        $this->assertDatabaseHas('log_aktivitas', [
            'user_id' => $this->klienUserA->id,
            'aksi' => 'menghapus_lowongan',
        ]);
    }

    public function test_sistem_menolak_hapus_lowongan_jika_sudah_menjadi_proyek(): void
    {
        $lowongan = Lowongan::create([
            'klien_profile_id' => $this->klienProfileA->id,
            'kategori_id' => $this->kategori->id,
            'mode' => ModeLowongan::FREELANCE,
            'judul' => 'Lowongan Sudah Jadi Proyek',
            'deskripsi' => 'Deskripsi lowongan yang sudah punya proyek.',
            'anggaran_min' => 1000000,
            'anggaran_maks' => 2000000,
            'tenggat' => Carbon::now()->addDays(5),
            'status' => StatusLowongan::AKTIF,
            'waktu_terbit' => now(),
        ]);

        $lamaran = Lamaran::create([
            'lowongan_id' => $lowongan->id,
            'freelancer_profile_id' => $this->freelancerProfile->id,
            'proposal' => 'Proposal diterima jadi proyek.',
            'penawaran_harga' => 1500000,
            'estimasi_hari' => 10,
            'status' => StatusLamaran::ACCEPTED->value,
        ]);

        Proyek::create([
            'lamaran_id' => $lamaran->id,
            'klien_profile_id' => $this->klienProfileA->id,
            'freelancer_profile_id' => $this->freelancerProfile->id,
            'status' => 'Berjalan',
            'harga_disepakati' => 1500000,
        ]);

        $response = $this->actingAs($this->klienUserA)
            ->delete(route('lowongan.destroy', $lowongan->id));

        $response->assertSessionHasErrors(['lowongan']);

        // Pastikan tidak di-soft-delete
        $this->assertNotSoftDeleted('lowongan', [
            'id' => $lowongan->id,
        ]);
    }

    public function test_klien_berhasil_menggandakan_lowongan_menjadi_draf_baru_dengan_tenggat_kosong_dan_tanpa_pelamar(): void
    {
        $lowonganAsal = Lowongan::create([
            'klien_profile_id' => $this->klienProfileA->id,
            'kategori_id' => $this->kategori->id,
            'mode' => ModeLowongan::FREELANCE,
            'judul' => 'Website Redesign UMKM Asal',
            'deskripsi' => 'Deskripsi detail lowongan asal yang pernah terbit.',
            'anggaran_min' => 2000000,
            'anggaran_maks' => 3500000,
            'tenggat' => Carbon::now()->addDays(7)->format('Y-m-d'),
            'status' => StatusLowongan::DITUTUP,
            'waktu_terbit' => Carbon::now()->subDays(10),
        ]);

        // Asal memiliki pelamar
        Lamaran::create([
            'lowongan_id' => $lowonganAsal->id,
            'freelancer_profile_id' => $this->freelancerProfile->id,
            'proposal' => 'Pelamar lama',
            'penawaran_harga' => 2500000,
            'estimasi_hari' => 5,
            'status' => 'Dikirim',
        ]);

        $response = $this->actingAs($this->klienUserA)
            ->post(route('lowongan.duplicate', $lowonganAsal->id));

        $response->assertSessionHas('success');

        // Draf baru harus ditemukan di database
        $drafBaru = Lowongan::where('klien_profile_id', $this->klienProfileA->id)
            ->where('id', '!=', $lowonganAsal->id)
            ->first();

        $this->assertNotNull($drafBaru);
        $this->assertEquals(StatusLowongan::DRAF, $drafBaru->status);
        $this->assertEquals('Website Redesign UMKM Asal', $drafBaru->judul);
        $this->assertEquals('Deskripsi detail lowongan asal yang pernah terbit.', $drafBaru->deskripsi);
        $this->assertEquals(ModeLowongan::FREELANCE, $drafBaru->mode);
        $this->assertEquals($this->kategori->id, $drafBaru->kategori_id);
        $this->assertEquals('2000000.00', (string) $drafBaru->anggaran_min);
        $this->assertEquals('3500000.00', (string) $drafBaru->anggaran_maks);

        // Syarat Wajib UC-36: Tenggat waktu harus kosong (null)
        $this->assertNull($drafBaru->tenggat);
        $this->assertNull($drafBaru->waktu_terbit);

        // Syarat Wajib UC-36: Data pelamar TIDAK ikut disalin
        $this->assertFalse($drafBaru->hasPelamar());
        $this->assertEquals(0, $drafBaru->lamaran()->count());

        // Redirect langsung ke edit draf baru
        $response->assertRedirect(route('lowongan.edit', $drafBaru->id));

        $this->assertDatabaseHas('log_aktivitas', [
            'user_id' => $this->klienUserA->id,
            'aksi' => 'menggandakan_lowongan',
        ]);
    }

    public function test_sistem_menolak_penggandaan_pada_lowongan_yang_soft_deleted(): void
    {
        $lowongan = Lowongan::create([
            'klien_profile_id' => $this->klienProfileA->id,
            'kategori_id' => $this->kategori->id,
            'mode' => ModeLowongan::FREELANCE,
            'judul' => 'Lowongan Terhapus',
            'deskripsi' => 'Deskripsi.',
            'anggaran_min' => 1000000,
            'anggaran_maks' => 2000000,
            'tenggat' => Carbon::now()->addDays(5),
            'status' => StatusLowongan::AKTIF,
            'waktu_terbit' => now(),
        ]);
        $lowongan->delete();

        $response = $this->actingAs($this->klienUserA)
            ->post(route('lowongan.duplicate', $lowongan->id));

        // Karena soft deleted dan route model binding, Laravel merespons 404
        $response->assertStatus(404);
    }

    public function test_sistem_menolak_penggandaan_pada_lowongan_berstatus_draf(): void
    {
        $lowonganDraf = Lowongan::create([
            'klien_profile_id' => $this->klienProfileA->id,
            'kategori_id' => $this->kategori->id,
            'mode' => ModeLowongan::FREELANCE,
            'judul' => 'Lowongan Masih Draf',
            'deskripsi' => 'Deskripsi draf.',
            'anggaran_min' => 1000000,
            'anggaran_maks' => 2000000,
            'tenggat' => Carbon::now()->addDays(5),
            'status' => StatusLowongan::DRAF,
            'waktu_terbit' => null,
        ]);

        $response = $this->actingAs($this->klienUserA)
            ->post(route('lowongan.duplicate', $lowonganDraf->id));

        $response->assertSessionHasErrors(['lowongan']);
    }

    public function test_klien_lain_ditolak_mengubah_menutup_membatalkan_menghapus_atau_menggandakan_lowongan_bukan_miliknya(): void
    {
        $lowonganA = Lowongan::create([
            'klien_profile_id' => $this->klienProfileA->id,
            'kategori_id' => $this->kategori->id,
            'mode' => ModeLowongan::FREELANCE,
            'judul' => 'Lowongan Milik Klien A',
            'deskripsi' => 'Deskripsi lowongan A.',
            'anggaran_min' => 1000000,
            'anggaran_maks' => 2000000,
            'tenggat' => Carbon::now()->addDays(5)->format('Y-m-d'),
            'status' => StatusLowongan::AKTIF,
            'waktu_terbit' => now(),
        ]);

        // Klien B mencoba update detail lowongan A -> 403
        $updateResponse = $this->actingAs($this->klienUserB)->put(route('lowongan.update', $lowonganA->id), [
            'mode' => 'Freelance',
            'kategori_id' => $this->kategori->id,
            'judul' => 'Usaha Pembajakan',
            'deskripsi' => 'Deskripsi bajakan.',
            'anggaran_min' => '1000000',
            'anggaran_maks' => '2000000',
            'tenggat' => Carbon::now()->addDays(5)->format('Y-m-d'),
        ]);
        $updateResponse->assertStatus(403);

        // Klien B mencoba tutup lowongan A -> 403
        $closeResponse = $this->actingAs($this->klienUserB)->post(route('lowongan.close', $lowonganA->id));
        $closeResponse->assertStatus(403);

        // Klien B mencoba batalkan lowongan A -> 403
        $cancelResponse = $this->actingAs($this->klienUserB)->post(route('lowongan.cancel', $lowonganA->id));
        $cancelResponse->assertStatus(403);

        // Klien B mencoba hapus lowongan A -> 403
        $destroyResponse = $this->actingAs($this->klienUserB)->delete(route('lowongan.destroy', $lowonganA->id));
        $destroyResponse->assertStatus(403);

        // Klien B mencoba gandakan lowongan A -> 403
        $duplicateResponse = $this->actingAs($this->klienUserB)->post(route('lowongan.duplicate', $lowonganA->id));
        $duplicateResponse->assertStatus(403);
    }
}
