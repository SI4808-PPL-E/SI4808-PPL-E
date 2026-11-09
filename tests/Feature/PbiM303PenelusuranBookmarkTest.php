<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Lowongan\Enums\ModeLowongan;
use App\Modules\Lowongan\Enums\StatusLowongan;
use App\Modules\Lowongan\Models\KategoriKeahlian;
use App\Modules\Lowongan\Models\Lowongan;
use App\Modules\Lowongan\Models\LowonganTersimpan;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Shared\Enums\Role;
use Carbon\Carbon;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PbiM303PenelusuranBookmarkTest extends TestCase
{
    use RefreshDatabase;

    private User $klienUser;

    private KlienProfile $klienProfile;

    private User $freelancerUser;

    private FreelancerProfile $freelancerProfile;

    private KategoriKeahlian $kategoriDesain;

    private KategoriKeahlian $kategoriWeb;

    private Lowongan $lowonganAktif1;

    private Lowongan $lowonganAktif2;

    private Lowongan $lowonganDraf;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutMiddleware(ValidateCsrfToken::class);

        // Kategori
        $this->kategoriDesain = KategoriKeahlian::create([
            'nama' => 'Desain Grafis',
            'aktif' => true,
        ]);
        $this->kategoriWeb = KategoriKeahlian::create([
            'nama' => 'Web Development',
            'aktif' => true,
        ]);

        // Klien & Profil
        $this->klienUser = User::factory()->create([
            'role' => Role::KLIEN,
        ]);
        $this->klienProfile = KlienProfile::create([
            'user_id' => $this->klienUser->id,
            'nama_organisasi' => 'CV Kreatif Digital',
            'jenis' => 'UMKM',
            'alamat' => 'Bandung',
        ]);

        // Freelancer & Profil
        $this->freelancerUser = User::factory()->create([
            'role' => Role::FREELANCER,
        ]);
        $this->freelancerProfile = FreelancerProfile::create([
            'user_id' => $this->freelancerUser->id,
            'tingkat_pengalaman' => 'Menengah',
            'ringkasan_profil' => 'Pengembang web spesialis Laravel React',
        ]);

        // Lowongan Aktif 1: Freelance Desain
        $this->lowonganAktif1 = Lowongan::create([
            'klien_profile_id' => $this->klienProfile->id,
            'kategori_id' => $this->kategoriDesain->id,
            'judul' => 'Redesain Logo dan Brand Kit Kedai Kopi',
            'deskripsi' => 'Membuat logo minimalis dan panduan warna lengkap untuk kedai kopi.',
            'mode' => ModeLowongan::FREELANCE,
            'status' => StatusLowongan::AKTIF,
            'anggaran_min' => 1500000,
            'anggaran_maks' => 2500000,
            'tenggat' => Carbon::now()->addDays(10),
            'waktu_terbit' => Carbon::now(),
        ]);

        // Lowongan Aktif 2: Karier Web
        $this->lowonganAktif2 = Lowongan::create([
            'klien_profile_id' => $this->klienProfile->id,
            'kategori_id' => $this->kategoriWeb->id,
            'judul' => 'Frontend React Developer Full-time',
            'deskripsi' => 'Dibutuhkan pengembang React untuk maintenance platform internal.',
            'mode' => ModeLowongan::KARIER,
            'status' => StatusLowongan::AKTIF,
            'anggaran_min' => 6000000,
            'anggaran_maks' => 9000000,
            'tenggat' => Carbon::now()->addDays(20),
            'waktu_terbit' => Carbon::now(),
        ]);

        // Lowongan Draf (tidak boleh muncul di penelusuran umum)
        $this->lowonganDraf = Lowongan::create([
            'klien_profile_id' => $this->klienProfile->id,
            'kategori_id' => $this->kategoriWeb->id,
            'judul' => 'Lowongan Rahasia Belum Terbit',
            'deskripsi' => 'Masih dalam penyusunan draf deskripsi.',
            'mode' => ModeLowongan::FREELANCE,
            'status' => StatusLowongan::DRAF,
            'anggaran_min' => 500000,
            'anggaran_maks' => 1000000,
            'tenggat' => Carbon::now()->addDays(3),
        ]);
    }

    // --- UC-13: PENELUSURAN & FILTER LOWONGAN ---

    public function test_pengguna_dapat_melihat_halaman_cari_lowongan(): void
    {
        $response = $this->actingAs($this->freelancerUser)
            ->get(route('lowongan.index'));

        $response->assertStatus(200);
    }

    public function test_lowongan_draf_tidak_muncul_di_pencarian(): void
    {
        $response = $this->actingAs($this->freelancerUser)
            ->get(route('lowongan.index', ['q' => 'Rahasia Belum Terbit']));

        $response->assertStatus(200);
        $response->assertDontSee('Lowongan Rahasia Belum Terbit');
    }

    public function test_filter_lowongan_berdasarkan_mode(): void
    {
        $response = $this->actingAs($this->freelancerUser)
            ->get(route('lowongan.index', ['mode' => 'Freelance']));

        $response->assertStatus(200);
        $response->assertSee('Redesain Logo dan Brand Kit Kedai Kopi');
        $response->assertDontSee('Frontend React Developer Full-time');
    }

    public function test_filter_lowongan_berdasarkan_kategori(): void
    {
        $response = $this->actingAs($this->freelancerUser)
            ->get(route('lowongan.index', ['kategori_id' => $this->kategoriWeb->id]));

        $response->assertStatus(200);
        $response->assertSee('Frontend React Developer Full-time');
        $response->assertDontSee('Redesain Logo dan Brand Kit Kedai Kopi');
    }

    public function test_filter_lowongan_berdasarkan_anggaran(): void
    {
        // Anggaran min 5 juta hanya menyaring lowongan kedua (6-9 juta)
        $response = $this->actingAs($this->freelancerUser)
            ->get(route('lowongan.index', ['min_anggaran' => 5000000]));

        $response->assertStatus(200);
        $response->assertSee('Frontend React Developer Full-time');
        $response->assertDontSee('Redesain Logo dan Brand Kit Kedai Kopi');
    }

    public function test_pencarian_kata_kunci(): void
    {
        $response = $this->actingAs($this->freelancerUser)
            ->get(route('lowongan.index', ['q' => 'Kedai Kopi']));

        $response->assertStatus(200);
        $response->assertSee('Redesain Logo dan Brand Kit Kedai Kopi');
        $response->assertDontSee('Frontend React Developer Full-time');
    }

    // --- UC-14: PENYIMPANAN LOWONGAN & CATATAN STRATEGI ---

    public function test_freelancer_dapat_toggle_simpan_dan_hapus_bookmark(): void
    {
        // 1. Simpan pertama kali (Bookmark ON)
        $response1 = $this->actingAs($this->freelancerUser)
            ->post(route('lowongan.bookmark.toggle', $this->lowonganAktif1->id));

        $response1->assertRedirect();
        $this->assertDatabaseHas('lowongan_tersimpan', [
            'freelancer_profile_id' => $this->freelancerProfile->id,
            'lowongan_id' => $this->lowonganAktif1->id,
        ]);

        // 2. Toggle kembali (Bookmark OFF / Hapus)
        $response2 = $this->actingAs($this->freelancerUser)
            ->post(route('lowongan.bookmark.toggle', $this->lowonganAktif1->id));

        $response2->assertRedirect();
        $this->assertDatabaseMissing('lowongan_tersimpan', [
            'freelancer_profile_id' => $this->freelancerProfile->id,
            'lowongan_id' => $this->lowonganAktif1->id,
        ]);
    }

    public function test_freelancer_dapat_mengakses_halaman_lowongan_tersimpan(): void
    {
        // Buat satu bookmark terlebih dahulu
        LowonganTersimpan::create([
            'freelancer_profile_id' => $this->freelancerProfile->id,
            'lowongan_id' => $this->lowonganAktif1->id,
            'catatan' => 'Siapkan portofolio branding',
        ]);

        $response = $this->actingAs($this->freelancerUser)
            ->get(route('lowongan.saved'));

        $response->assertStatus(200);
        $response->assertSee('Redesain Logo dan Brand Kit Kedai Kopi');
        $response->assertSee('Siapkan portofolio branding');
    }

    public function test_klien_tidak_dapat_mengakses_halaman_lowongan_tersimpan(): void
    {
        $response = $this->actingAs($this->klienUser)
            ->get(route('lowongan.saved'));

        // Middleware peran membatasi hanya Freelancer
        $response->assertStatus(403);
    }

    public function test_freelancer_dapat_memperbarui_catatan_strategi_bookmark(): void
    {
        $saved = LowonganTersimpan::create([
            'freelancer_profile_id' => $this->freelancerProfile->id,
            'lowongan_id' => $this->lowonganAktif1->id,
            'catatan' => 'Catatan awal',
        ]);

        $response = $this->actingAs($this->freelancerUser)
            ->put(route('lowongan.bookmark.catatan', $saved->id), [
                'catatan' => 'Tawarkan paket bonus 3 revisi desain logo.',
            ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('lowongan_tersimpan', [
            'id' => $saved->id,
            'catatan' => 'Tawarkan paket bonus 3 revisi desain logo.',
        ]);
    }

    public function test_freelancer_dapat_menghapus_satu_bookmark(): void
    {
        $saved = LowonganTersimpan::create([
            'freelancer_profile_id' => $this->freelancerProfile->id,
            'lowongan_id' => $this->lowonganAktif1->id,
            'catatan' => 'Akan dihapus',
        ]);

        $response = $this->actingAs($this->freelancerUser)
            ->delete(route('lowongan.bookmark.destroy', $saved->id));

        $response->assertRedirect();
        $this->assertDatabaseMissing('lowongan_tersimpan', [
            'id' => $saved->id,
        ]);
    }

    public function test_freelancer_dapat_menghapus_semua_bookmark(): void
    {
        LowonganTersimpan::create([
            'freelancer_profile_id' => $this->freelancerProfile->id,
            'lowongan_id' => $this->lowonganAktif1->id,
        ]);
        LowonganTersimpan::create([
            'freelancer_profile_id' => $this->freelancerProfile->id,
            'lowongan_id' => $this->lowonganAktif2->id,
        ]);

        $this->assertEquals(2, LowonganTersimpan::where('freelancer_profile_id', $this->freelancerProfile->id)->count());

        $response = $this->actingAs($this->freelancerUser)
            ->delete(route('lowongan.bookmark.destroyAll'));

        $response->assertRedirect();
        $this->assertEquals(0, LowonganTersimpan::where('freelancer_profile_id', $this->freelancerProfile->id)->count());
    }
}
