<?php

declare(strict_types=1);

namespace Tests\Browser;

use App\Models\User;
use App\Modules\Konfigurasi\Models\Keahlian;
use App\Modules\Shared\Enums\Role;
use Laravel\Dusk\Browser;
use Tests\Browser\Concerns\InteractsWithJobMate;
use Tests\DuskTestCase;

/**
 * Pengujian E2E Black-Box Laravel Dusk — KE-29 (PBI-M2-05): Pengelolaan Master Skill Tags oleh Admin.
 *
 * Strategi Pengujian (Equivalence Partitioning & Boundary Value Analysis):
 * 1. Partisi Peran & Otorisasi:
 *    - Valid: Admin mengakses `/admin/konfigurasi` dan mengelola bagian "Skill tags".
 *    - Tidak valid: Freelancer ditolak (403).
 * 2. Partisi Validasi Nama Master Skill:
 *    - Valid: Nama unik (termasuk batas atas panjang 100 karakter).
 *    - Tidak valid: Nama kosong; nama duplikat case-insensitive dengan spasi tepi
 *      ("  dusk skill  " terhadap "Dusk Skill") ditolak dengan pesan "Nama keahlian sudah digunakan.".
 * 3. Partisi Status Pemakaian Master Skill:
 *    - Belum dipakai: Tombol "Hapus" tersedia; pembatalan dialog (`dismissDialog`) mempertahankan data,
 *      konfirmasi (`acceptDialog`) menghapus data dari daftar.
 *    - Sudah dipakai pada profil Freelancer: Label "Sudah dipakai" tampil, tombol "Hapus" tidak
 *      disediakan, dan Admin hanya dapat mengubah atau menonaktifkan ("Nonaktifkan").
 */
class MasterKeahlianAdminTest extends DuskTestCase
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

    public function test_admin_crud_master_skill_validasi_duplikat_batas_seratus_dan_dialog_hapus(): void
    {
        $admin = $this->trackUser(User::factory()->admin()->create());
        $suffix = uniqid();
        $namaBatas100 = str_pad("DuskMaxSkill {$suffix} ", 100, 'A');
        $namaAwal = "Dusk Alpha {$suffix}";
        $namaUbah = "Dusk Beta {$suffix}";

        $this->browse(function (Browser $browser) use ($admin, $namaBatas100, $namaAwal, $namaUbah): void {
            $browser->loginAs($admin)
                ->visit('/admin/konfigurasi')
                ->waitForText('Skill tags', 10);

            // Kondisi batas atas panjang nama valid (100 karakter)
            $browser->press('Tambah skill')
                ->waitFor('[role="dialog"] #keahlian-nama', 10)
                ->within('[role="dialog"]', function (Browser $modal) use ($namaBatas100): void {
                    $modal->type('#keahlian-nama', $namaBatas100)
                        ->press('Simpan');
                })
                ->waitUntilMissing('[role="dialog"]', 10)
                ->waitForText($namaBatas100, 10);

            $idBatas100 = (int) Keahlian::query()->where('nama', $namaBatas100)->value('id');
            $this->assertGreaterThan(0, $idBatas100);
            $this->createdKeahlianIds[] = $idBatas100;

            $this->assertRowText($browser, $namaBatas100, 'Aktif');
            $this->assertRowText($browser, $namaBatas100, 'Belum dipakai');

            // Tambah skill kedua untuk pengujian duplikat, ubah, nonaktifkan, dan hapus
            $browser->press('Tambah skill')
                ->waitFor('[role="dialog"] #keahlian-nama', 10)
                ->within('[role="dialog"]', function (Browser $modal) use ($namaAwal): void {
                    $modal->type('#keahlian-nama', $namaAwal)
                        ->press('Simpan');
                })
                ->waitUntilMissing('[role="dialog"]', 10)
                ->waitForText($namaAwal, 10);

            $idAwal = (int) Keahlian::query()->where('nama', $namaAwal)->value('id');
            $this->assertGreaterThan(0, $idAwal);
            $this->createdKeahlianIds[] = $idAwal;

            // Partisi tidak valid: nama kosong & duplikat case-insensitive dengan spasi tepi
            $browser->press('Tambah skill')
                ->waitFor('[role="dialog"] #keahlian-nama', 10)
                ->within('[role="dialog"]', function (Browser $modal) use ($namaAwal): void {
                    $modal->press('Simpan')
                        ->waitForText('required', 10)
                        ->type('#keahlian-nama', '  '.strtolower($namaAwal).'  ')
                        ->press('Simpan')
                        ->waitForText('Nama keahlian sudah digunakan.', 10)
                        ->press('Batal');
                })
                ->waitUntilMissing('[role="dialog"]', 10);

            // Edit nama skill dari baris tabelnya
            $this->clickRowButton($browser, $namaAwal, 'Edit');
            $browser->waitFor('[role="dialog"] #keahlian-nama', 10)
                ->within('[role="dialog"]', function (Browser $modal) use ($namaUbah): void {
                    $modal->clear('#keahlian-nama')
                        ->type('#keahlian-nama', $namaUbah)
                        ->press('Simpan');
                })
                ->waitUntilMissing('[role="dialog"]', 10)
                ->waitForText($namaUbah, 10)
                ->assertDontSee($namaAwal);

            // Toggle Nonaktifkan -> Aktifkan
            $this->clickRowButton($browser, $namaUbah, 'Nonaktifkan');
            $this->waitForRowButton($browser, $namaUbah, 'Aktifkan');
            $this->assertRowText($browser, $namaUbah, 'Nonaktif');

            $this->clickRowButton($browser, $namaUbah, 'Aktifkan');
            $this->waitForRowButton($browser, $namaUbah, 'Nonaktifkan');
            $this->assertRowText($browser, $namaUbah, 'Aktif');

            // Dialog konfirmasi hapus: batal -> tetap ada; setuju -> terhapus fisik
            $this->clickRowButton($browser, $namaUbah, 'Hapus');
            $browser->waitForDialog(5)
                ->dismissDialog()
                ->pause(250)
                ->assertSee($namaUbah);

            $this->clickRowButton($browser, $namaUbah, 'Hapus');
            $browser->waitForDialog(5)
                ->acceptDialog();
            $this->waitUntilRowMissing($browser, $namaUbah);
            $browser->assertDontSee($namaUbah);
        });
    }

    public function test_skill_sudah_dipakai_tidak_memiliki_tombol_hapus_dan_non_admin_ditolak(): void
    {
        $admin = $this->trackUser(User::factory()->admin()->create());
        $freelancer = $this->trackUser(User::factory()->create(['role' => Role::FREELANCER]));
        $profile = $freelancer->freelancerProfile()->create();

        $namaTerpakai = 'Dusk Used Skill '.uniqid();
        $skill = Keahlian::query()->create(['nama' => $namaTerpakai, 'aktif' => true]);
        $this->createdKeahlianIds[] = $skill->id;
        $profile->keahlian()->attach($skill->id);

        $this->browse(function (Browser $browser) use ($admin, $freelancer, $namaTerpakai): void {
            $browser->loginAs($admin)
                ->visit('/admin/konfigurasi')
                ->waitForText($namaTerpakai, 10);

            $this->assertRowText($browser, $namaTerpakai, 'Sudah dipakai');
            $this->assertRowMissingButton($browser, $namaTerpakai, 'Hapus');

            $browser->loginAs($freelancer)
                ->visit('/admin/konfigurasi')
                ->assertSee('403');
        });
    }
}
