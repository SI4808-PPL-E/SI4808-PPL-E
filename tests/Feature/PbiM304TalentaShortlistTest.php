<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Konfigurasi\Models\Keahlian;
use App\Modules\Lowongan\Models\TalentaTersimpan;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Profil\Models\TingkatPengalaman;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Enums\StatusAkun;
use App\Modules\Ulasan\Models\Ulasan;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PbiM304TalentaShortlistTest extends TestCase
{
    use RefreshDatabase;

    private User $klienUserA;

    private KlienProfile $klienProfileA;

    private User $klienUserB;

    private KlienProfile $klienProfileB;

    private User $freelancerAktif1;

    private FreelancerProfile $profileAktif1;

    private User $freelancerAktif2;

    private FreelancerProfile $profileAktif2;

    private User $freelancerNonaktif;

    private FreelancerProfile $profileNonaktif;

    private User $freelancerBelumVerif;

    private FreelancerProfile $profileBelumVerif;

    private TingkatPengalaman $tingkatPemula;

    private TingkatPengalaman $tingkatMenengah;

    private Keahlian $skillReact;

    private Keahlian $skillLaravel;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutMiddleware(ValidateCsrfToken::class);

        $this->tingkatPemula = TingkatPengalaman::create([
            'nama' => 'Pemula',
            'rentang_bulan_min' => 0,
            'rentang_bulan_max' => 12,
            'kuota_lamaran_harian' => 10,
        ]);

        $this->tingkatMenengah = TingkatPengalaman::create([
            'nama' => 'Menengah',
            'rentang_bulan_min' => 13,
            'rentang_bulan_max' => 24,
            'kuota_lamaran_harian' => 5,
        ]);

        $this->skillReact = Keahlian::create(['nama' => 'React.js', 'aktif' => true]);
        $this->skillLaravel = Keahlian::create(['nama' => 'Laravel', 'aktif' => true]);

        // Klien A & B
        $this->klienUserA = User::factory()->create([
            'name' => 'Klien A',
            'role' => Role::KLIEN,
            'status' => StatusAkun::AKTIF,
        ]);
        $this->klienProfileA = KlienProfile::create([
            'user_id' => $this->klienUserA->id,
            'nama_organisasi' => 'Toko Kopi A',
            'jenis' => 'UMKM',
            'alamat' => 'Bandung',
        ]);

        $this->klienUserB = User::factory()->create([
            'name' => 'Klien B',
            'role' => Role::KLIEN,
            'status' => StatusAkun::AKTIF,
        ]);
        $this->klienProfileB = KlienProfile::create([
            'user_id' => $this->klienUserB->id,
            'nama_organisasi' => 'Toko Batik B',
            'jenis' => 'UMKM',
            'alamat' => 'Yogyakarta',
        ]);

        // Freelancer Aktif & Terverifikasi 1 (Menengah, React.js, 20 bulan)
        $this->freelancerAktif1 = User::factory()->create([
            'name' => 'Raka Frontend',
            'role' => Role::FREELANCER,
            'status' => StatusAkun::AKTIF,
        ]);
        $this->profileAktif1 = FreelancerProfile::create([
            'user_id' => $this->freelancerAktif1->id,
            'bio' => 'Spesialis React dan TypeScript untuk aplikasi UMKM.',
            'status_verifikasi' => 'Terverifikasi',
            'total_bulan_pengalaman' => 20,
            'tingkat_id' => $this->tingkatMenengah->id,
        ]);
        $this->profileAktif1->keahlian()->attach($this->skillReact->id);

        // Freelancer Aktif & Terverifikasi 2 (Pemula, Laravel, 6 bulan)
        $this->freelancerAktif2 = User::factory()->create([
            'name' => 'Sinta Backend',
            'role' => Role::FREELANCER,
            'status' => StatusAkun::AKTIF,
        ]);
        $this->profileAktif2 = FreelancerProfile::create([
            'user_id' => $this->freelancerAktif2->id,
            'bio' => 'Backend engineer fokus pada Laravel dan PostgreSQL.',
            'status_verifikasi' => 'Approved',
            'total_bulan_pengalaman' => 6,
            'tingkat_id' => $this->tingkatPemula->id,
        ]);
        $this->profileAktif2->keahlian()->attach($this->skillLaravel->id);

        // Freelancer Nonaktif (tetap terverifikasi, tapi akun Nonaktif -> tidak boleh muncul di /talenta)
        $this->freelancerNonaktif = User::factory()->create([
            'name' => 'Talenta Nonaktif',
            'role' => Role::FREELANCER,
            'status' => StatusAkun::NONAKTIF,
        ]);
        $this->profileNonaktif = FreelancerProfile::create([
            'user_id' => $this->freelancerNonaktif->id,
            'bio' => 'Akun sudah dinonaktifkan admin.',
            'status_verifikasi' => 'Terverifikasi',
            'total_bulan_pengalaman' => 15,
            'tingkat_id' => $this->tingkatMenengah->id,
        ]);

        // Freelancer Belum Terverifikasi (akun Aktif, tapi belum verifikasi -> tidak boleh muncul di /talenta)
        $this->freelancerBelumVerif = User::factory()->create([
            'name' => 'Talenta Belum Verifikasi',
            'role' => Role::FREELANCER,
            'status' => StatusAkun::AKTIF,
        ]);
        $this->profileBelumVerif = FreelancerProfile::create([
            'user_id' => $this->freelancerBelumVerif->id,
            'bio' => 'Baru daftar belum mengajukan dokumen.',
            'status_verifikasi' => 'Belum Terverifikasi',
            'total_bulan_pengalaman' => 10,
            'tingkat_id' => $this->tingkatPemula->id,
        ]);
    }

    public function test_tamu_dan_freelancer_ditolak_akses_penelusuran_dan_shortlist_talenta(): void
    {
        $this->get(route('talenta.index'))->assertRedirect(route('login'));
        $this->get(route('talenta.tersimpan.index'))->assertRedirect(route('login'));

        $this->actingAs($this->freelancerAktif1)->get(route('talenta.index'))->assertStatus(403);
        $this->actingAs($this->freelancerAktif1)->get(route('talenta.tersimpan.index'))->assertStatus(403);
        $this->actingAs($this->freelancerAktif1)
            ->post(route('talenta.tersimpan.toggle', $this->profileAktif2->id))
            ->assertStatus(403);
    }

    public function test_klien_hanya_melihat_freelancer_aktif_dan_terverifikasi_di_penelusuran(): void
    {
        $response = $this->actingAs($this->klienUserA)->get(route('talenta.index'));
        $response->assertStatus(200);

        $response->assertInertia(fn ($page) => $page
            ->component('talenta/index')
            ->has('talentaList.data', 2)
            ->where('talentaList.data', function ($items) {
                $names = collect($items)->pluck('nama')->all();

                return in_array('Raka Frontend', $names, true)
                    && in_array('Sinta Backend', $names, true)
                    && ! in_array('Talenta Nonaktif', $names, true)
                    && ! in_array('Talenta Belum Verifikasi', $names, true);
            })
        );
    }

    public function test_pencarian_kata_kunci_filter_tingkat_filter_skill_dan_pengurutan_berjalan_benar(): void
    {
        // Buat proyek selesai + ulasan untuk memberi rating 5.0 pada Sinta Backend & 3.0 pada Raka Frontend
        $proyekSinta = Proyek::create([
            'klien_profile_id' => $this->klienProfileB->id,
            'freelancer_profile_id' => $this->profileAktif2->id,
            'status' => StatusProyek::SELESAI,
            'harga_disepakati' => 1500000,
        ]);
        Ulasan::create([
            'proyek_id' => $proyekSinta->id,
            'pemberi_id' => $this->klienUserB->id,
            'penerima_id' => $this->freelancerAktif2->id,
            'rating' => 5,
            'komentar' => 'Sangat rapi dan tepat waktu.',
        ]);

        $proyekRaka = Proyek::create([
            'klien_profile_id' => $this->klienProfileB->id,
            'freelancer_profile_id' => $this->profileAktif1->id,
            'status' => StatusProyek::SELESAI,
            'harga_disepakati' => 2000000,
        ]);
        Ulasan::create([
            'proyek_id' => $proyekRaka->id,
            'pemberi_id' => $this->klienUserB->id,
            'penerima_id' => $this->freelancerAktif1->id,
            'rating' => 3,
            'komentar' => 'Cukup baik.',
        ]);

        // 1. Pencarian kata kunci
        $searchRes = $this->actingAs($this->klienUserA)->get(route('talenta.index', ['q' => 'PostgreSQL']));
        $searchRes->assertInertia(fn ($page) => $page
            ->has('talentaList.data', 1)
            ->where('talentaList.data.0.nama', 'Sinta Backend')
        );

        // 2. Filter tingkat pengalaman
        $tingkatRes = $this->actingAs($this->klienUserA)->get(route('talenta.index', ['tingkat' => $this->tingkatMenengah->id]));
        $tingkatRes->assertInertia(fn ($page) => $page
            ->has('talentaList.data', 1)
            ->where('talentaList.data.0.nama', 'Raka Frontend')
        );

        // 3. Filter skill tags
        $skillRes = $this->actingAs($this->klienUserA)->get(route('talenta.index', ['skill' => $this->skillReact->id]));
        $skillRes->assertInertia(fn ($page) => $page
            ->has('talentaList.data', 1)
            ->where('talentaList.data.0.nama', 'Raka Frontend')
        );

        // 4. Urutkan rating tertinggi -> Sinta Backend (5.0) di urutan pertama
        $sortRatingRes = $this->actingAs($this->klienUserA)->get(route('talenta.index', ['sort' => 'rating_tertinggi']));
        $sortRatingRes->assertInertia(fn ($page) => $page
            ->has('talentaList.data', 2)
            ->where('talentaList.data.0.nama', 'Sinta Backend')
            ->where('talentaList.data.0.rata_rata_rating', 5)
            ->where('talentaList.data.0.jumlah_ulasan', 1)
        );

        // 5. Urutkan pengalaman terbanyak -> Raka Frontend (20 bulan) di urutan pertama
        $sortExpRes = $this->actingAs($this->klienUserA)->get(route('talenta.index', ['sort' => 'pengalaman_terbanyak']));
        $sortExpRes->assertInertia(fn ($page) => $page
            ->has('talentaList.data', 2)
            ->where('talentaList.data.0.nama', 'Raka Frontend')
        );
    }

    public function test_simpan_shortlist_bersifat_idempoten_dan_toggle_berjalan_normal(): void
    {
        // Simpan via store (POST /talenta/tersimpan) dua kali -> tidak error duplikat
        $this->actingAs($this->klienUserA)
            ->post(route('talenta.tersimpan.store'), [
                'freelancer_profile_id' => $this->profileAktif1->id,
                'catatan' => 'Kandidat kuat untuk UI',
            ])
            ->assertSessionHas('success');

        $this->actingAs($this->klienUserA)
            ->post(route('talenta.tersimpan.store'), [
                'freelancer_profile_id' => $this->profileAktif1->id,
                'catatan' => 'Catatan kedua',
            ])
            ->assertSessionHas('success');

        $this->assertEquals(1, TalentaTersimpan::where('klien_profile_id', $this->klienProfileA->id)->count());

        $this->assertDatabaseHas('log_aktivitas', [
            'user_id' => $this->klienUserA->id,
            'aksi' => 'menyimpan_talenta_shortlist',
        ]);

        // Toggle hapus
        $this->actingAs($this->klienUserA)
            ->post(route('talenta.tersimpan.toggle', $this->profileAktif1->id))
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('talenta_tersimpan', [
            'klien_profile_id' => $this->klienProfileA->id,
            'freelancer_profile_id' => $this->profileAktif1->id,
        ]);
    }

    public function test_klien_berhasil_ubah_catatan_dengan_validasi_maks_1000_karakter_dan_hapus_shortlist(): void
    {
        $shortlist = TalentaTersimpan::create([
            'klien_profile_id' => $this->klienProfileA->id,
            'freelancer_profile_id' => $this->profileAktif1->id,
            'catatan' => 'Catatan awal',
        ]);

        // Validasi gagal > 1000 karakter
        $this->actingAs($this->klienUserA)
            ->patch(route('talenta.tersimpan.update', $shortlist->id), [
                'catatan' => str_repeat('a', 1001),
            ])
            ->assertSessionHasErrors(['catatan']);

        // Update valid
        $this->actingAs($this->klienUserA)
            ->patch(route('talenta.tersimpan.update', $shortlist->id), [
                'catatan' => 'Cocok untuk proyek Q1 2027',
            ])
            ->assertSessionHas('success');

        $this->assertDatabaseHas('talenta_tersimpan', [
            'id' => $shortlist->id,
            'catatan' => 'Cocok untuk proyek Q1 2027',
        ]);

        $this->assertDatabaseHas('log_aktivitas', [
            'user_id' => $this->klienUserA->id,
            'aksi' => 'mengubah_catatan_shortlist',
        ]);

        // Hapus shortlist
        $this->actingAs($this->klienUserA)
            ->delete(route('talenta.tersimpan.destroy', $shortlist->id))
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('talenta_tersimpan', [
            'id' => $shortlist->id,
        ]);

        $this->assertDatabaseHas('log_aktivitas', [
            'user_id' => $this->klienUserA->id,
            'aksi' => 'menghapus_talenta_shortlist',
        ]);
    }

    public function test_akun_freelancer_dinonaktifkan_admin_tetap_tampil_di_shortlist_dengan_penanda_tidak_aktif(): void
    {
        TalentaTersimpan::create([
            'klien_profile_id' => $this->klienProfileA->id,
            'freelancer_profile_id' => $this->profileNonaktif->id,
            'catatan' => 'Disimpan sebelum akun dinonaktifkan',
        ]);

        $response = $this->actingAs($this->klienUserA)->get(route('talenta.tersimpan.index'));
        $response->assertStatus(200);

        $response->assertInertia(fn ($page) => $page
            ->component('talenta/tersimpan')
            ->has('shortlist', 1)
            ->where('shortlist.0.is_akun_aktif', false)
            ->where('shortlist.0.status_akun', 'Nonaktif')
            ->where('shortlist.0.talenta.nama', 'Talenta Nonaktif')
            ->where('shortlist.0.talenta.undang_url', null)
        );
    }

    public function test_klien_lain_ditolak_melihat_mengubah_atau_menghapus_shortlist_milik_klien_lain(): void
    {
        $shortlistA = TalentaTersimpan::create([
            'klien_profile_id' => $this->klienProfileA->id,
            'freelancer_profile_id' => $this->profileAktif1->id,
            'catatan' => 'Catatan rahasia Klien A',
        ]);

        // Klien B tidak melihat shortlist milik Klien A
        $this->actingAs($this->klienUserB)
            ->get(route('talenta.tersimpan.index'))
            ->assertInertia(fn ($page) => $page->has('shortlist', 0));

        // Klien B ditolak mengubah catatan milik Klien A -> 403
        $this->actingAs($this->klienUserB)
            ->patch(route('talenta.tersimpan.update', $shortlistA->id), [
                'catatan' => 'Mencoba membajak catatan',
            ])
            ->assertStatus(403);

        // Klien B ditolak menghapus shortlist milik Klien A -> 403
        $this->actingAs($this->klienUserB)
            ->delete(route('talenta.tersimpan.destroy', $shortlistA->id))
            ->assertStatus(403);
    }

    public function test_filter_keahlian_laravel_menampilkan_fajar_pratama(): void
    {
        $skillLaravel = Keahlian::firstOrCreate(['nama' => 'Laravel'], ['aktif' => true]);

        $fajarUser = User::create([
            'name' => 'Fajar Pratama',
            'email' => 'fajar.skill@jobmate.test',
            'password' => bcrypt('password'),
            'role' => Role::FREELANCER,
            'status' => StatusAkun::AKTIF,
        ]);

        $fajarProfile = FreelancerProfile::create([
            'user_id' => $fajarUser->id,
            'bio' => 'Backend & Fullstack Laravel Developer.',
            'total_bulan_pengalaman' => 18,
            'status_verifikasi' => 'Terverifikasi',
            'tingkat_id' => $this->tingkatMenengah->id,
        ]);
        $fajarProfile->keahlian()->attach($skillLaravel->id);

        $response = $this->actingAs($this->klienUserA)
            ->get(route('talenta.index', ['skill' => $skillLaravel->id]));

        $response->assertStatus(200);
        $response->assertInertia(function ($page) {
            $names = collect($page->toArray()['props']['talentaList']['data'])->pluck('nama')->all();
            $this->assertContains('Fajar Pratama', $names);
            $this->assertNotContains('Raka Frontend', $names);
        });
    }

    public function test_edge_case_klien_a_tidak_dapat_mengubah_atau_menghapus_catatan_shortlist_klien_b(): void
    {
        $shortlistB = TalentaTersimpan::create([
            'klien_profile_id' => $this->klienProfileB->id,
            'freelancer_profile_id' => $this->profileAktif2->id,
            'catatan' => 'Catatan privat Klien B',
        ]);

        $this->actingAs($this->klienUserA)
            ->patch(route('talenta.tersimpan.update', $shortlistB->id), [
                'catatan' => 'Diubah oleh Klien A',
            ])
            ->assertStatus(403);

        $this->actingAs($this->klienUserA)
            ->delete(route('talenta.tersimpan.destroy', $shortlistB->id))
            ->assertStatus(403);

        $this->assertDatabaseHas('talenta_tersimpan', [
            'id' => $shortlistB->id,
            'catatan' => 'Catatan privat Klien B',
        ]);
    }
}
