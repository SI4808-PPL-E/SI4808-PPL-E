<?php

declare(strict_types=1);

namespace Tests\Browser;

use App\Models\User;
use App\Modules\Konfigurasi\Models\Keahlian;
use App\Modules\Lowongan\Models\TalentaTersimpan;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Profil\Models\TingkatPengalaman;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Enums\StatusAkun;
use Illuminate\Foundation\Testing\DatabaseTruncation;
use Illuminate\Support\Facades\Hash;
use Laravel\Dusk\Browser;
use Tests\DuskTestCase;

class Sprint2TalentaShortlistTest extends DuskTestCase
{
    use DatabaseTruncation;

    private function loginViaBrowser(Browser $browser, User $user, string $password = 'password'): void
    {
        $browser->visit('/login')
            ->waitFor('input[name="email"]')
            ->type('input[name="email"]', $user->email)
            ->type('input[name="password"]', $password)
            ->press('button[type="submit"]')
            ->waitForLocation('/dashboard', 30);
    }

    public function test_klien_dapat_menelusuri_memfilter_toggle_shortlist_dan_kelola_catatan(): void
    {
        $tingkatPemula = TingkatPengalaman::create([
            'nama' => 'Pemula',
            'rentang_bulan_min' => 0,
            'rentang_bulan_max' => 12,
            'kuota_lamaran_harian' => 10,
        ]);

        $tingkatMenengah = TingkatPengalaman::create([
            'nama' => 'Menengah',
            'rentang_bulan_min' => 13,
            'rentang_bulan_max' => 24,
            'kuota_lamaran_harian' => 5,
        ]);

        $skillReact = Keahlian::create(['nama' => 'React.js', 'aktif' => true]);
        $skillLaravel = Keahlian::create(['nama' => 'Laravel', 'aktif' => true]);

        $klienUser = User::create([
            'name' => 'Klien Pencari Talenta',
            'email' => 'klien.talenta@jobmate.test',
            'password' => Hash::make('password'),
            'role' => Role::KLIEN,
            'status' => StatusAkun::AKTIF,
        ]);

        $klienProfile = KlienProfile::create([
            'user_id' => $klienUser->id,
            'nama_organisasi' => 'Kedai Nusantara',
            'jenis' => 'UMKM',
            'alamat' => 'Yogyakarta',
        ]);

        // Talenta 1: Aktif & Terverifikasi
        $talenta1User = User::create([
            'name' => 'Raka Frontend',
            'email' => 'raka.dusk@jobmate.test',
            'password' => Hash::make('password'),
            'role' => Role::FREELANCER,
            'status' => StatusAkun::AKTIF,
        ]);
        $talenta1Profile = FreelancerProfile::create([
            'user_id' => $talenta1User->id,
            'bio' => 'Frontend engineer ahli React dan TypeScript.',
            'status_verifikasi' => 'Terverifikasi',
            'total_bulan_pengalaman' => 20,
            'tingkat_id' => $tingkatMenengah->id,
        ]);
        $talenta1Profile->keahlian()->attach($skillReact->id);

        // Talenta 2: Aktif & Approved (termasuk status terverifikasi valid)
        $talenta2User = User::create([
            'name' => 'Sinta Backend',
            'email' => 'sinta.dusk@jobmate.test',
            'password' => Hash::make('password'),
            'role' => Role::FREELANCER,
            'status' => StatusAkun::AKTIF,
        ]);
        $talenta2Profile = FreelancerProfile::create([
            'user_id' => $talenta2User->id,
            'bio' => 'Backend engineer Laravel dan PostgreSQL.',
            'status_verifikasi' => 'Approved',
            'total_bulan_pengalaman' => 8,
            'tingkat_id' => $tingkatPemula->id,
        ]);
        $talenta2Profile->keahlian()->attach($skillLaravel->id);

        $this->browse(function (Browser $browser) use ($klienUser, $klienProfile, $talenta1Profile, $tingkatMenengah, $skillReact) {
            $this->loginViaBrowser($browser, $klienUser);

            // 1. Buka penelusuran talenta
            $browser->visit('/talenta')
                ->waitForText('Penelusuran Talenta')
                ->assertSee('Raka Frontend')
                ->assertSee('Sinta Backend');

            // 2. Uji pencarian kata kunci + filter tingkat + filter skill
            $browser->type('@talenta-search-input', 'React')
                ->keys('@talenta-search-input', '{enter}')
                ->waitUntilMissingText('Sinta Backend')
                ->assertSee('Raka Frontend')
                ->select('@talenta-tingkat-select', (string) $tingkatMenengah->id)
                ->select('@talenta-skill-select', (string) $skillReact->id)
                ->waitForText('Raka Frontend');

            // 3. Toggle simpan Raka Frontend ke shortlist
            $browser->click('@btn-toggle-shortlist-'.$talenta1Profile->id)
                ->waitForText('Talenta Tersimpan (1)');

            $shortlist = TalentaTersimpan::where('klien_profile_id', $klienProfile->id)
                ->where('freelancer_profile_id', $talenta1Profile->id)
                ->first();
            $this->assertNotNull($shortlist);

            // 4. Buka halaman shortlist & ubah catatan pribadi
            $browser->click('@btn-ke-shortlist')
                ->waitForLocation('/talenta/tersimpan')
                ->waitForText('Talenta Tersimpan (Shortlist)')
                ->assertSee('Raka Frontend')
                ->click('@btn-edit-catatan-'.$shortlist->id)
                ->waitFor('@input-catatan-'.$shortlist->id)
                ->type('@input-catatan-'.$shortlist->id, 'Kandidat prioritas sprint Q1')
                ->click('@btn-simpan-catatan-'.$shortlist->id)
                ->waitUntilMissing('@input-catatan-'.$shortlist->id, 15)
                ->waitForText('Kandidat prioritas sprint Q1');

            $this->assertDatabaseHas('talenta_tersimpan', [
                'id' => $shortlist->id,
                'catatan' => 'Kandidat prioritas sprint Q1',
            ]);

            // 5. Cari di halaman shortlist berdasarkan kata kunci catatan
            $browser->type('@shortlist-search-input', 'prioritas sprint')
                ->keys('@shortlist-search-input', '{enter}')
                ->waitForText('Raka Frontend');
        });
    }

    public function test_talenta_nonaktif_atau_belum_verifikasi_tidak_muncul_dan_klien_lain_ditolak_403(): void
    {
        $klienA = User::create([
            'name' => 'Klien A',
            'email' => 'kliena.shortlist@jobmate.test',
            'password' => Hash::make('password'),
            'role' => Role::KLIEN,
            'status' => StatusAkun::AKTIF,
        ]);
        $profilKlienA = KlienProfile::create([
            'user_id' => $klienA->id,
            'nama_organisasi' => 'Perusahaan A',
            'jenis' => 'UMKM',
            'alamat' => 'Bandung',
        ]);

        $klienB = User::create([
            'name' => 'Klien B',
            'email' => 'klienb.shortlist@jobmate.test',
            'password' => Hash::make('password'),
            'role' => Role::KLIEN,
            'status' => StatusAkun::AKTIF,
        ]);
        KlienProfile::create([
            'user_id' => $klienB->id,
            'nama_organisasi' => 'Perusahaan B',
            'jenis' => 'UMKM',
            'alamat' => 'Jakarta',
        ]);

        // Talenta valid
        $talentaValid = User::create([
            'name' => 'Talenta Valid Aktif',
            'email' => 'valid.dusk@jobmate.test',
            'password' => Hash::make('password'),
            'role' => Role::FREELANCER,
            'status' => StatusAkun::AKTIF,
        ]);
        $profilValid = FreelancerProfile::create([
            'user_id' => $talentaValid->id,
            'bio' => 'Talenta terverifikasi dan aktif.',
            'status_verifikasi' => 'Verified',
            'total_bulan_pengalaman' => 12,
        ]);

        // Talenta nonaktif
        $talentaNonaktif = User::create([
            'name' => 'Talenta Dinonaktifkan',
            'email' => 'nonaktif.dusk@jobmate.test',
            'password' => Hash::make('password'),
            'role' => Role::FREELANCER,
            'status' => StatusAkun::NONAKTIF,
        ]);
        FreelancerProfile::create([
            'user_id' => $talentaNonaktif->id,
            'bio' => 'Tidak boleh tampil di penelusuran.',
            'status_verifikasi' => 'Terverifikasi',
            'total_bulan_pengalaman' => 15,
        ]);

        // Talenta belum terverifikasi
        $talentaBelumVerif = User::create([
            'name' => 'Talenta Belum Verif',
            'email' => 'belumverif.dusk@jobmate.test',
            'password' => Hash::make('password'),
            'role' => Role::FREELANCER,
            'status' => StatusAkun::AKTIF,
        ]);
        FreelancerProfile::create([
            'user_id' => $talentaBelumVerif->id,
            'bio' => 'Belum verifikasi dokumen.',
            'status_verifikasi' => 'Belum Terverifikasi',
            'total_bulan_pengalaman' => 10,
        ]);

        $shortlistMilikA = TalentaTersimpan::create([
            'klien_profile_id' => $profilKlienA->id,
            'freelancer_profile_id' => $profilValid->id,
            'catatan' => 'Catatan privat milik Klien A',
        ]);

        $this->browse(function (Browser $browser) use ($klienB, $shortlistMilikA) {
            $this->loginViaBrowser($browser, $klienB);

            // 1. Talenta non-aktif dan belum terverifikasi tidak muncul di /talenta
            $browser->visit('/talenta')
                ->waitForText('Penelusuran Talenta')
                ->assertSee('Talenta Valid Aktif')
                ->assertDontSee('Talenta Dinonaktifkan')
                ->assertDontSee('Talenta Belum Verif');

            // 2. Shortlist milik Klien A tidak muncul di halaman shortlist Klien B
            $browser->visit('/talenta/tersimpan')
                ->waitForText('Talenta Tersimpan (Shortlist)')
                ->assertDontSee('Catatan privat milik Klien A');

            // 3. Klien B mencoba PATCH catatan dan DELETE shortlist milik Klien A -> harus ditolak 403
            $patchStatus = $browser->script("
                const xsrf = decodeURIComponent(document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] || '');
                return fetch('/talenta/tersimpan/{$shortlistMilikA->id}', {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                        'Accept': 'application/json',
                        'X-XSRF-TOKEN': xsrf
                    },
                    body: JSON.stringify({ catatan: 'Mencoba ubah catatan orang lain' })
                }).then(r => r.status);
            ")[0];

            $deleteStatus = $browser->script("
                const xsrf = decodeURIComponent(document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] || '');
                return fetch('/talenta/tersimpan/{$shortlistMilikA->id}', {
                    method: 'DELETE',
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest',
                        'Accept': 'application/json',
                        'X-XSRF-TOKEN': xsrf
                    }
                }).then(r => r.status);
            ")[0];

            $this->assertEquals(403, $patchStatus);
            $this->assertEquals(403, $deleteStatus);
        });

        $this->assertDatabaseHas('talenta_tersimpan', [
            'id' => $shortlistMilikA->id,
            'catatan' => 'Catatan privat milik Klien A',
        ]);
    }
}
