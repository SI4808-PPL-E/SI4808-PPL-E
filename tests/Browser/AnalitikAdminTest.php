<?php

declare(strict_types=1);

namespace Tests\Browser;

use App\Models\User;
use App\Modules\Shared\Enums\Role;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Laravel\Dusk\Browser;
use Tests\Browser\Concerns\InteractsWithJobMate;
use Tests\DuskTestCase;

/**
 * Pengujian E2E Black-Box Laravel Dusk — KE-25 (PBI-M2-04): Dashboard Analitik & Laporan Tersimpan Admin.
 *
 * Strategi Pengujian (Equivalence Partitioning & Boundary Value Analysis):
 * 1. Partisi Peran & Otorisasi:
 *    - Valid: Admin dapat membuka `/admin/analitik`, memfilter, melihat tren, menyimpan, membuka,
 *      mengubah, dan menghapus laporan miliknya sendiri.
 *    - Tidak valid: Tamu diarahkan ke `/login`; non-Admin (Freelancer/Klien) ditolak (403);
 *      Admin lain tidak dapat melihat daftar laporan tersimpan milik Admin pembuat.
 * 2. Partisi Rentang Periode & Filter Mode Lowongan:
 *    - Periode berisi data (`mode_lowongan`: Semua mode, Karier, Freelance): KPI, tren, tabel status,
 *      funnel cohort ("Proyek mulai berjalan"), dan status escrow non-simulasi tampil akurat.
 *    - Kondisi batas bawah valid (dari == sampai, rentang 1 hari): filter tetap diterima tanpa error.
 *    - Partisi periode kosong (2000-01-01 s.d. 2000-01-02): empty state tren, tabel status, dan funnel tampil.
 *    - Partisi periode terbalik tidak valid (dari > sampai): validasi menolak dan menampilkan pesan galat.
 * 3. Partisi & Kondisi Batas Laporan Tersimpan:
 *    - Batas atas panjang nama valid: tepat 120 karakter (diterima dan tersimpan).
 *    - Nama duplikat untuk Admin yang sama: ditolak validasi.
 *    - Dialog konfirmasi hapus: membatalkan (`dismissDialog`) mempertahankan laporan; menyetujui
 *      (`acceptDialog`) menghapus laporan secara permanen.
 */
class AnalitikAdminTest extends DuskTestCase
{
    use InteractsWithJobMate;

    protected function setUp(): void
    {
        parent::setUp();
        $this->setUpJobMateFixtures();
    }

    protected function tearDown(): void
    {
        $this->tearDownJobMateFixtures();
        parent::tearDown();
    }

    private function setReactTextInput(Browser $browser, string $selector, string $value): void
    {
        $selectorJson = json_encode($selector, JSON_THROW_ON_ERROR);
        $valueJson = json_encode($value, JSON_THROW_ON_ERROR);

        $browser->script(<<<JS
            const el = document.querySelector({$selectorJson});
            if (el) {
                const lastValue = el.value;
                const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
                setter.call(el, {$valueJson});
                const tracker = el._valueTracker;
                if (tracker) {
                    tracker.setValue(lastValue);
                }
                el.dispatchEvent(new Event('input', { bubbles: true }));
                el.dispatchEvent(new Event('change', { bubbles: true }));
            }
        JS);
    }

    public function test_admin_melihat_analitik_periode_data_batas_satu_hari_dan_empty_state(): void
    {
        $hariIni = CarbonImmutable::today();
        $tanggalHariIni = $hariIni->toDateString();
        $awalBulan = $hariIni->startOfMonth()->toDateString();

        $admin = $this->trackUser(User::factory()->admin()->create());
        $klien = $this->trackUser(User::factory()->klien()->create());
        $klienProfile = $klien->klienProfile()->create([
            'nama_organisasi' => 'Dusk Org Analitik',
            'jenis' => 'UMKM',
            'alamat' => 'Jl. Dusk No. 1',
        ]);
        $freelancer = $this->trackUser(User::factory()->create(['role' => Role::FREELANCER]));
        $freelancerProfile = $freelancer->freelancerProfile()->create();

        $kategoriId = (int) DB::table('kategori_keahlian')->insertGetId([
            'nama' => 'Kategori Dusk '.uniqid(),
            'aktif' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        $this->createdKategoriIds[] = $kategoriId;

        $lowonganId = (int) DB::table('lowongan')->insertGetId([
            'klien_profile_id' => $klienProfile->id,
            'kategori_id' => $kategoriId,
            'mode' => 'Karier',
            'judul' => 'Lowongan Cohort Dusk',
            'deskripsi' => 'Lowongan untuk verifikasi funnel cohort analitik.',
            'anggaran_min' => '1000000.00',
            'anggaran_maks' => '2000000.00',
            'tenggat' => $hariIni->addDays(14)->toDateString(),
            'status' => 'aktif',
            'created_at' => $hariIni->setTime(9, 0, 0),
            'updated_at' => $hariIni->setTime(9, 0, 0),
        ]);

        $lamaranId = (int) DB::table('lamaran')->insertGetId([
            'lowongan_id' => $lowonganId,
            'freelancer_profile_id' => $freelancerProfile->id,
            'proposal' => 'Proposal Dusk cohort.',
            'penawaran_harga' => '1500000.00',
            'estimasi_hari' => 7,
            'status' => 'Accepted',
            'waktu_tinjau' => $hariIni->setTime(10, 0, 0),
            'created_at' => $hariIni->setTime(9, 30, 0),
            'updated_at' => $hariIni->setTime(10, 0, 0),
        ]);

        $proyekId = (int) DB::table('proyek')->insertGetId([
            'lamaran_id' => $lamaranId,
            'klien_profile_id' => $klienProfile->id,
            'freelancer_profile_id' => $freelancerProfile->id,
            'status' => 'Selesai',
            'tgl_mulai' => $hariIni->setTime(11, 0, 0),
            'tgl_selesai' => $hariIni->setTime(16, 0, 0),
            'harga_disepakati' => '1500000.00',
            'created_at' => $hariIni->setTime(10, 30, 0),
            'updated_at' => $hariIni->setTime(16, 0, 0),
        ]);

        DB::table('ulasan')->insert([
            'proyek_id' => $proyekId,
            'pemberi_id' => $klien->id,
            'penerima_id' => $freelancer->id,
            'rating' => 5,
            'komentar' => 'Sangat baik untuk pengujian analitik.',
            'created_at' => $hariIni->setTime(17, 0, 0),
            'updated_at' => $hariIni->setTime(17, 0, 0),
        ]);

        $this->browse(function (Browser $browser) use ($admin, $awalBulan, $tanggalHariIni): void {
            $this->loginViaForm($browser, $admin->email);

            $browser->visit('/admin/analitik')
                ->waitForText('Analitik Platform', 10)
                ->assertPathIs('/admin/analitik')
                ->assertSee('Dari lamaran ke hasil kerja')
                ->assertSee('Proyek mulai berjalan')
                ->assertSee('Perputaran escrow simulasi')
                ->assertSee('Data perputaran escrow belum tersedia karena skema Modul 6 belum terintegrasi.')
                ->assertSee("{$awalBulan} sampai {$tanggalHariIni}");

            // Interaksi JS: beralih kartu metrik untuk memperbarui grafik tren harian
            $browser->press('Lamaran masuk')
                ->pause(150)
                ->assertSee('Tren harian');

            // Kondisi batas bawah valid: rentang 1 hari (dari == sampai) + filter mode Karier
            $this->setReactDateInput($browser, '#analitik-dari', $tanggalHariIni);
            $this->setReactDateInput($browser, '#analitik-sampai', $tanggalHariIni);
            $browser->select('#analitik-mode', 'Karier')
                ->press('Terapkan')
                ->waitForText("{$tanggalHariIni} sampai {$tanggalHariIni}", 10)
                ->assertSee('Proyek mulai berjalan')
                ->assertSee('100%');

            // Partisi periode kosong: seluruh komponen menampilkan empty state
            $this->setReactDateInput($browser, '#analitik-dari', '2000-01-01');
            $this->setReactDateInput($browser, '#analitik-sampai', '2000-01-02');
            $browser->select('#analitik-mode', '')
                ->press('Terapkan')
                ->waitForText('2000-01-01 sampai 2000-01-02', 10)
                ->assertSee('Belum ada data pada periode ini.')
                ->assertSee('Tidak ada data pada periode ini.')
                ->assertSee('Belum ada lamaran pada periode yang dipilih, jadi funnel belum dapat dihitung.');
        });
    }

    public function test_admin_crud_laporan_tersimpan_validasi_duplikat_periode_terbalik_dan_dialog_hapus(): void
    {
        $admin = $this->trackUser(User::factory()->admin()->create());
        $uniquePrefix = 'Laporan Dusk '.uniqid().' ';
        $namaBatas120 = str_pad($uniquePrefix, 120, 'X');
        $namaDiubah = 'Laporan Diubah '.uniqid();

        $this->browse(function (Browser $browser) use ($admin, $namaBatas120, $namaDiubah): void {
            $browser->loginAs($admin)
                ->visit('/admin/analitik')
                ->waitForText('Laporan tersimpan', 10);

            // Kondisi batas atas nama valid (120 karakter)
            $this->setReactTextInput($browser, '#laporan-baru', $namaBatas120);
            $browser->pause(100)
                ->assertInputValue('#laporan-baru', $namaBatas120)
                ->press('Simpan konfigurasi')
                ->waitForText('Buka laporan', 10);

            $laporanId = (int) DB::table('laporan_tersimpan')
                ->where('admin_id', $admin->id)
                ->where('nama', $namaBatas120)
                ->value('id');

            $this->assertGreaterThan(0, $laporanId);

            // Partisi tidak valid: nama laporan duplikat pada Admin yang sama
            $this->setReactTextInput($browser, '#laporan-baru', $namaBatas120);
            $browser->pause(100)
                ->press('Simpan konfigurasi')
                ->waitForText('already been taken', 10);

            // Partisi tidak valid: rentang tanggal terbalik (dari > sampai)
            $this->setReactDateInput($browser, '#analitik-dari', '2026-12-15');
            $this->setReactDateInput($browser, '#analitik-sampai', '2026-12-01');
            $browser->press('Terapkan')
                ->waitFor('[role="alert"]', 10)
                ->assertSee('after or equal');

            // Perbarui nama, mode, dan periode laporan tersimpan
            $this->setReactTextInput($browser, "#laporan-{$laporanId}", $namaDiubah);
            $browser->pause(100)
                ->select("#laporan-mode-{$laporanId}", 'Freelance');
            $this->setReactDateInput($browser, "#laporan-dari-{$laporanId}", '2026-12-01');
            $this->setReactDateInput($browser, "#laporan-sampai-{$laporanId}", '2026-12-05');
            $browser->within("form:has(#laporan-{$laporanId})", function (Browser $form): void {
                $form->press('Simpan perubahan');
            })
                ->waitFor("button[aria-label=\"Hapus laporan {$namaDiubah}\"]", 10)
                ->visit('/admin/analitik')
                ->waitFor("button[aria-label=\"Hapus laporan {$namaDiubah}\"]", 10)
                ->assertInputValue("#laporan-{$laporanId}", $namaDiubah);

            // Buka laporan tersimpan -> mengembalikan filter dan periode tersimpan
            $browser->clickLink('Buka laporan')
                ->waitForText('2026-12-01 sampai 2026-12-05', 10)
                ->assertSelected('#analitik-mode', 'Freelance');

            // Uji dialog konfirmasi hapus: batal -> data tetap; setuju -> data terhapus
            $browser->click("button[aria-label=\"Hapus laporan {$namaDiubah}\"]")
                ->waitForDialog(5)
                ->dismissDialog()
                ->pause(250)
                ->assertPresent("button[aria-label=\"Hapus laporan {$namaDiubah}\"]")
                ->assertInputValue("#laporan-{$laporanId}", $namaDiubah);

            $browser->click("button[aria-label=\"Hapus laporan {$namaDiubah}\"]")
                ->waitForDialog(5)
                ->acceptDialog()
                ->waitUntilMissing("button[aria-label=\"Hapus laporan {$namaDiubah}\"]", 10)
                ->assertMissing("#laporan-{$laporanId}");
        });
    }

    public function test_rbac_analitik_menolak_non_admin_dan_isolasi_laporan_antar_admin(): void
    {
        $adminPemilik = $this->trackUser(User::factory()->admin()->create());
        $adminLain = $this->trackUser(User::factory()->admin()->create());
        $freelancer = $this->trackUser(User::factory()->create(['role' => Role::FREELANCER]));
        $namaRahasia = 'Laporan Privat '.uniqid();

        DB::table('laporan_tersimpan')->insert([
            'admin_id' => $adminPemilik->id,
            'nama' => $namaRahasia,
            'filter' => json_encode(['mode_lowongan' => null], JSON_THROW_ON_ERROR),
            'periode' => json_encode(['dari' => '2026-12-01', 'sampai' => '2026-12-10'], JSON_THROW_ON_ERROR),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->browse(function (Browser $browser) use ($adminLain, $freelancer, $namaRahasia): void {
            // Tamu diarahkan ke login
            $browser->logout()
                ->visit('/admin/analitik')
                ->waitForLocation('/login', 10)
                ->assertPathIs('/login');

            // Non-Admin ditolak 403
            $browser->loginAs($freelancer)
                ->visit('/admin/analitik')
                ->assertSee('403');

            // Admin lain tidak melihat laporan milik Admin pemilik
            $browser->loginAs($adminLain)
                ->visit('/admin/analitik')
                ->waitForText('Analitik Platform', 10)
                ->assertDontSee($namaRahasia);
        });
    }
}
