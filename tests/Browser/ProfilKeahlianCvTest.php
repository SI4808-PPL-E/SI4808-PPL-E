<?php

declare(strict_types=1);

namespace Tests\Browser;

use App\Models\User;
use App\Modules\Konfigurasi\Models\Keahlian;
use App\Modules\Shared\Enums\Role;
use Facebook\WebDriver\WebDriverBy;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Laravel\Dusk\Browser;
use Tests\Browser\Concerns\InteractsWithJobMate;
use Tests\DuskTestCase;

/**
 * Pengujian E2E Black-Box Laravel Dusk — KE-29 (PBI-M2-05): Skill Tags & CV PDF Privat Freelancer.
 *
 * Strategi Pengujian (Equivalence Partitioning & Boundary Value Analysis):
 * 1. Partisi & Kondisi Batas Pemilihan Skill Profil:
 *    - Pencarian skill (`#skill-search`): kueri cocok menampilkan skill target; kueri tanpa hasil
 *      menampilkan "Tidak ada skill yang cocok dengan pencarian.".
 *    - Kondisi batas bawah valid (0 skill): mengosongkan seluruh skill -> "0 / 15 skill terpilih".
 *    - Kondisi batas atas valid (15 skill): memilih tepat 15 skill -> "15 / 15 skill terpilih",
 *      dan checkbox ke-16 otomatis berstatus `disabled` di UI sehingga tidak dapat melebihi batas.
 *    - Skill nonaktif yang sudah terpasang tetap tampil dengan badge "Nonaktif".
 *    - Tampilan profil publik (`/profil/freelancer/{user}`): menampilkan daftar keahlian tanpa
 *      mengekspos metadata atau tautan CV.
 * 2. Partisi & Kondisi Batas Berkas CV PDF Privat:
 *    - Format tidak valid (`.txt`): ditolak di klien dengan pesan "Pilih berkas PDF dengan ekstensi .pdf."
 *      dan tombol unggah berstatus `disabled`.
 *    - Ukuran melebihi batas (> 5 MB, 5.1 MB): ditolak di klien dengan pesan
 *      "Ukuran CV tidak boleh melebihi 5 MB." dan tombol unggah berstatus `disabled`.
 *    - Format & ukuran valid (`<= 5 MB`): unggah berhasil, ganti CV menggantikan berkas fisik lama,
 *      pembatalan dialog hapus mempertahankan CV, dan konfirmasi hapus menghapus record serta berkas fisik.
 * 3. Partisi Peran & Policy Akses CV:
 *    - Non-Freelancer (Admin/Klien) ditolak mengakses `/profil/freelancer/keahlian-cv` (403).
 *    - Klien yang hanya memiliki lamaran berstatus `Ditutup` ditolak mengunduh CV Freelancer (403).
 */
class ProfilKeahlianCvTest extends DuskTestCase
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

    public function test_freelancer_kelola_skill_batas_nol_dan_lima_belas_serta_tampil_di_profil_publik(): void
    {
        $freelancer = $this->trackUser(User::factory()->create(['role' => Role::FREELANCER]));
        $profile = $freelancer->freelancerProfile()->create([
            'bio' => 'Profil pengujian skill Dusk.',
        ]);

        $prefix = 'DuskSkill'.substr(uniqid(), -5);
        $inactiveSkill = Keahlian::query()->create(['nama' => "{$prefix}_Legacy", 'aktif' => false]);
        $this->createdKeahlianIds[] = $inactiveSkill->id;
        $profile->keahlian()->attach($inactiveSkill->id);

        $activeSkills = [];
        for ($i = 1; $i <= 15; $i++) {
            $skill = Keahlian::query()->create([
                'nama' => sprintf('%s_%02d', $prefix, $i),
                'aktif' => true,
            ]);
            $this->createdKeahlianIds[] = $skill->id;
            $activeSkills[] = $skill;
        }

        $selectedIds = array_merge(
            [$inactiveSkill->id],
            array_map(static fn (Keahlian $s): int => $s->id, array_slice($activeSkills, 0, 14))
        );
        $sixteenthSkill = $activeSkills[14];

        $this->browse(function (Browser $browser) use (
            $freelancer,
            $prefix,
            $inactiveSkill,
            $activeSkills,
            $sixteenthSkill,
            $selectedIds
        ): void {
            $this->loginViaForm($browser, $freelancer->email);

            $browser->visit('/profil/freelancer/keahlian-cv')
                ->waitForText('Skill & CV', 10)
                ->assertSee('1 / 15 skill terpilih')
                ->assertSee($inactiveSkill->nama)
                ->assertSee('Nonaktif');

            // Partisi pencarian: tidak cocok -> empty state; cocok -> hanya target tampil
            $browser->type('#skill-search', 'ZZZ_TIDAK_COCOK_'.uniqid())
                ->waitForText('Tidak ada skill yang cocok dengan pencarian.', 10)
                ->clear('#skill-search')
                ->type('#skill-search', $prefix)
                ->waitForText($activeSkills[0]->nama, 10);

            // Kondisi batas atas valid: pilih tepat 15 skill (1 nonaktif terpasang + 14 aktif)
            foreach (array_slice($activeSkills, 0, 14) as $skill) {
                $browser->clickAtXPath("//label[contains(., '{$skill->nama}')]//input[@type='checkbox']");
            }

            $browser->waitForText('15 / 15 skill terpilih', 10);

            // Kondisi batas atas terlampaui: checkbox ke-16 otomatis disabled oleh UI
            $this->assertTrue(
                $browser->driver
                    ->findElement(WebDriverBy::xpath("//label[contains(., '{$sixteenthSkill->nama}')]//input[@type='checkbox']"))
                    ->getAttribute('disabled') !== null
            );

            $browser->press('Simpan keahlian')
                ->waitForText('Skill profil berhasil diperbarui.', 10);

            $this->assertSame(15, DB::table('freelancer_keahlian')->where('freelancer_profile_id', $freelancer->freelancerProfile->id)->count());

            // Profil publik menampilkan skill yang dipilih tanpa membocorkan CV
            $browser->visit("/profil/freelancer/{$freelancer->id}")
                ->waitForText($activeSkills[0]->nama, 10)
                ->assertSee('Keahlian')
                ->assertSee($inactiveSkill->nama)
                ->assertDontSee('Unduh CV')
                ->assertDontSee('Berkas tersimpan pada disk privat');

            // Kondisi batas bawah valid: kosongkan semua skill menjadi 0 / 15
            $browser->visit('/profil/freelancer/keahlian-cv')
                ->waitForText('15 / 15 skill terpilih', 10)
                ->type('#skill-search', $prefix)
                ->waitForText($inactiveSkill->nama, 10);

            foreach ($selectedIds as $id) {
                $nama = $id === $inactiveSkill->id
                    ? $inactiveSkill->nama
                    : collect($activeSkills)->firstWhere('id', $id)->nama;
                $browser->clickAtXPath("//label[contains(., '{$nama}')]//input[@type='checkbox']");
            }

            $browser->waitForText('0 / 15 skill terpilih', 10)
                ->press('Simpan keahlian')
                ->waitForText('Skill profil berhasil diperbarui.', 10);

            $this->assertSame(0, DB::table('freelancer_keahlian')->where('freelancer_profile_id', $freelancer->freelancerProfile->id)->count());
        });
    }

    public function test_freelancer_unggah_validasi_batas_cv_ganti_dan_hapus_berkas_fisik(): void
    {
        $freelancer = $this->trackUser(User::factory()->create(['role' => Role::FREELANCER]));
        $profile = $freelancer->freelancerProfile()->create();

        $invalidTxt = $this->buatFileSementara('bukan-cv.txt', 128, 'plain text');
        $oversizedPdf = $this->buatFileSementara('cv-kebesaran.pdf', (5 * 1024 * 1024) + 102400);
        $validPdfAwal = $this->buatFileSementara('cv-dusk-awal.pdf', 1024);
        $validPdfBaru = $this->buatFileSementara('cv-dusk-baru.pdf', 1536);

        $this->browse(function (Browser $browser) use (
            $freelancer,
            $profile,
            $invalidTxt,
            $oversizedPdf,
            $validPdfAwal,
            $validPdfBaru
        ): void {
            $browser->loginAs($freelancer)
                ->visit('/profil/freelancer/keahlian-cv')
                ->waitForText('Belum ada CV yang diunggah.', 10);

            // Partisi tidak valid: format selain PDF
            $browser->attach('#cv-upload', $invalidTxt)
                ->waitForText('Pilih berkas PDF dengan ekstensi .pdf.', 10)
                ->assertDisabled('form:has(#cv-upload) button[type="submit"]')
                ->pause(100);

            // Kondisi batas tidak valid: ukuran > 5 MB
            $browser->attach('#cv-upload', $oversizedPdf)
                ->waitForText('Ukuran CV tidak boleh melebihi 5 MB.', 10)
                ->assertDisabled('form:has(#cv-upload) button[type="submit"]');

            // Partisi valid: unggah CV PDF pertama
            $browser->attach('#cv-upload', $validPdfAwal)
                ->pause(150)
                ->press('Unggah CV')
                ->waitForText('CV berhasil disimpan.', 10)
                ->assertSee(basename($validPdfAwal))
                ->assertSee('Berkas tersimpan pada disk privat.')
                ->assertSeeLink('Unduh CV');

            $profile->refresh();
            $pathAwal = $profile->cv_path;
            $this->assertNotNull($pathAwal);
            $this->createdStoragePaths[] = $pathAwal;
            $this->assertTrue(Storage::disk('local')->exists($pathAwal));

            // Ganti CV -> nama baru tampil dan berkas lama dihapus dari disk
            $browser->attach('#cv-upload', $validPdfBaru)
                ->pause(150)
                ->press('Ganti CV')
                ->waitForText(basename($validPdfBaru), 10)
                ->assertSee('CV berhasil disimpan.')
                ->assertDontSee(basename($validPdfAwal));

            $profile->refresh();
            $pathBaru = $profile->cv_path;
            $this->assertNotNull($pathBaru);
            $this->assertNotSame($pathAwal, $pathBaru);
            $this->createdStoragePaths[] = $pathBaru;
            $this->assertFalse(Storage::disk('local')->exists($pathAwal));
            $this->assertTrue(Storage::disk('local')->exists($pathBaru));

            // Dialog hapus CV: batal -> CV tetap ada; setuju -> CV dan berkas fisik terhapus
            $browser->press('Hapus CV')
                ->waitForDialog(5)
                ->dismissDialog()
                ->pause(250)
                ->assertSee(basename($validPdfBaru));

            $browser->press('Hapus CV')
                ->waitForDialog(5)
                ->acceptDialog()
                ->waitForText('CV berhasil dihapus.', 10)
                ->assertSee('Belum ada CV yang diunggah.');

            $profile->refresh();
            $this->assertNull($profile->cv_path);
            $this->assertFalse(Storage::disk('local')->exists($pathBaru));
        });
    }

    public function test_rbac_keahlian_cv_menolak_admin_dan_klien_lamaran_ditutup(): void
    {
        $admin = $this->trackUser(User::factory()->admin()->create());
        $freelancer = $this->trackUser(User::factory()->create(['role' => Role::FREELANCER]));
        $profile = $freelancer->freelancerProfile()->create();

        $cvPath = "cv/{$freelancer->id}/dusk-policy-check.pdf";
        Storage::disk('local')->put($cvPath, "%PDF-1.4\npolicy check");
        $this->createdStoragePaths[] = $cvPath;
        $profile->forceFill([
            'cv_path' => $cvPath,
            'cv_nama_asli' => 'dusk-policy-check.pdf',
        ])->save();

        $klienDitutup = $this->trackUser(User::factory()->klien()->create());
        $klienProfile = $klienDitutup->klienProfile()->create([
            'nama_organisasi' => 'Org Dusk Policy',
            'jenis' => 'UMKM',
            'alamat' => 'Jl. Policy No. 2',
        ]);
        $kategoriId = (int) DB::table('kategori_keahlian')->insertGetId([
            'nama' => 'Kategori Policy '.uniqid(),
            'aktif' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        $this->createdKategoriIds[] = $kategoriId;

        $lowonganId = (int) DB::table('lowongan')->insertGetId([
            'klien_profile_id' => $klienProfile->id,
            'kategori_id' => $kategoriId,
            'mode' => 'Karier',
            'judul' => 'Lowongan Policy Dusk',
            'deskripsi' => 'Lowongan untuk uji akses CV.',
            'anggaran_min' => '1000000.00',
            'anggaran_maks' => '1500000.00',
            'tenggat' => now()->addWeek()->toDateString(),
            'status' => 'ditutup',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('lamaran')->insert([
            'lowongan_id' => $lowonganId,
            'freelancer_profile_id' => $profile->id,
            'proposal' => 'Proposal uji policy CV.',
            'penawaran_harga' => '1200000.00',
            'estimasi_hari' => 5,
            'status' => 'Ditutup',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->browse(function (Browser $browser) use ($admin, $klienDitutup, $freelancer, $profile): void {
            // Admin ditolak masuk halaman pengelolaan Skill & CV milik Freelancer
            $browser->loginAs($admin)
                ->visit('/profil/freelancer/keahlian-cv')
                ->assertSee('403');

            // Klien yang hanya memiliki lamaran Ditutup ditolak mengunduh CV (403)
            $browser->loginAs($klienDitutup)
                ->visit("/profil/freelancer/{$profile->id}/cv")
                ->assertSee('403');

            // Klien melihat profil publik Freelancer tanpa tautan CV
            $browser->visit("/profil/freelancer/{$freelancer->id}")
                ->waitForText($freelancer->name, 10)
                ->assertSee('Keahlian')
                ->assertDontSee('Unduh CV')
                ->assertDontSee('dusk-policy-check.pdf');
        });
    }
}
