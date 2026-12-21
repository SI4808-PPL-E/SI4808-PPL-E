<?php

declare(strict_types=1);

namespace Tests\Browser;

use App\Models\User;
use App\Modules\Lowongan\Enums\ModeLowongan;
use App\Modules\Lowongan\Enums\StatusLowongan;
use App\Modules\Lowongan\Models\KategoriKeahlian;
use App\Modules\Lowongan\Models\Lowongan;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Enums\StatusAkun;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\DatabaseTruncation;
use Illuminate\Support\Facades\Hash;
use Laravel\Dusk\Browser;
use Tests\DuskTestCase;

class Sprint2LowonganKloningTest extends DuskTestCase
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

    public function test_klien_dapat_melihat_mengelola_status_dan_mengkloning_lowongan(): void
    {
        $kategori = KategoriKeahlian::create([
            'nama' => 'Pengembangan Web',
            'aktif' => true,
        ]);

        $klienUser = User::create([
            'name' => 'Klien UMKM Satu',
            'email' => 'klien1.dusk@jobmate.test',
            'password' => Hash::make('password'),
            'role' => Role::KLIEN,
            'status' => StatusAkun::AKTIF,
        ]);

        $klienProfile = KlienProfile::create([
            'user_id' => $klienUser->id,
            'nama_organisasi' => 'Toko Kopi Senja',
            'jenis' => 'UMKM',
            'alamat' => 'Bandung',
        ]);

        $klienLain = User::create([
            'name' => 'Klien UMKM Dua',
            'email' => 'klien2.dusk@jobmate.test',
            'password' => Hash::make('password'),
            'role' => Role::KLIEN,
            'status' => StatusAkun::AKTIF,
        ]);

        $klienLainProfile = KlienProfile::create([
            'user_id' => $klienLain->id,
            'nama_organisasi' => 'Batik Jaya',
            'jenis' => 'UMKM',
            'alamat' => 'Solo',
        ]);

        $lowonganAktif = Lowongan::create([
            'klien_profile_id' => $klienProfile->id,
            'kategori_id' => $kategori->id,
            'mode' => ModeLowongan::FREELANCE,
            'judul' => 'Redesain Website Toko Kopi',
            'deskripsi' => 'Membangun ulang tampilan landing page dan katalog produk kopi.',
            'anggaran_min' => 1500000,
            'anggaran_maks' => 3000000,
            'tenggat' => Carbon::now()->addDays(10)->format('Y-m-d'),
            'status' => StatusLowongan::AKTIF,
            'waktu_terbit' => now(),
        ]);

        $lowonganDraf = Lowongan::create([
            'klien_profile_id' => $klienProfile->id,
            'kategori_id' => $kategori->id,
            'mode' => ModeLowongan::KARIER,
            'judul' => 'Draf Social Media Intern',
            'deskripsi' => 'Lowongan magang pengelolaan konten media sosial toko.',
            'anggaran_min' => 1000000,
            'anggaran_maks' => 1500000,
            'tenggat' => Carbon::now()->addDays(14)->format('Y-m-d'),
            'status' => StatusLowongan::DRAF,
            'waktu_terbit' => null,
        ]);

        Lowongan::create([
            'klien_profile_id' => $klienLainProfile->id,
            'kategori_id' => $kategori->id,
            'mode' => ModeLowongan::FREELANCE,
            'judul' => 'Lowongan Rahasia Klien Lain',
            'deskripsi' => 'Tidak boleh muncul di daftar Klien Satu.',
            'anggaran_min' => 2000000,
            'anggaran_maks' => 4000000,
            'tenggat' => Carbon::now()->addDays(7)->format('Y-m-d'),
            'status' => StatusLowongan::AKTIF,
            'waktu_terbit' => now(),
        ]);

        $this->browse(function (Browser $browser) use ($klienUser, $lowonganAktif, $lowonganDraf) {
            $this->loginViaBrowser($browser, $klienUser);

            // 1. Buka halaman kelola lowongan & pastikan hanya lowongan milik sendiri yang tampil
            $browser->visit('/lowongan/kelola')
                ->waitForText('Kelola Lowongan Kerja')
                ->assertSee($lowonganAktif->judul)
                ->assertSee($lowonganDraf->judul)
                ->assertDontSee('Lowongan Rahasia Klien Lain');

            // 2. Filter tab Draf & kembali ke Semua Lowongan
            $browser->click('@status-tab-draf')
                ->waitUntilMissingText($lowonganAktif->judul)
                ->assertSee($lowonganDraf->judul)
                ->click('@status-tab-semua')
                ->waitForText($lowonganAktif->judul);

            // 3. Kelola status: Tutup lowongan aktif
            $browser->click('@btn-tutup-'.$lowonganAktif->id)
                ->waitFor('@modal-confirm-action', 10)
                ->click('@modal-confirm-action')
                ->waitUntilMissing('@modal-confirm-action', 10)
                ->waitUntilMissing('@btn-tutup-'.$lowonganAktif->id, 10);

            $this->assertDatabaseHas('lowongan', [
                'id' => $lowonganAktif->id,
                'status' => StatusLowongan::DITUTUP->value,
            ]);

            // 4. Kloning (Gandakan) lowongan yang pernah terbit menjadi draf baru
            $browser->click('@btn-gandakan-'.$lowonganAktif->id)
                ->waitFor('@modal-confirm-action', 10)
                ->click('@modal-confirm-action')
                ->waitFor('@edit-judul-input', 15);

            $drafSalinan = Lowongan::where('klien_profile_id', $lowonganAktif->klien_profile_id)
                ->where('id', '!=', $lowonganAktif->id)
                ->where('id', '!=', $lowonganDraf->id)
                ->first();

            $this->assertNotNull($drafSalinan);
            $this->assertEquals(StatusLowongan::DRAF, $drafSalinan->status);
            $this->assertNull($drafSalinan->tenggat);

            // Pastikan redirect ke halaman edit draf baru dengan tenggat kosong & bisa diterbitkan
            $browser->assertPathIs('/lowongan/'.$drafSalinan->id.'/edit')
                ->assertInputValue('@edit-judul-input', $lowonganAktif->judul)
                ->assertInputValue('@edit-tenggat-input', '');
        });
    }

    public function test_klien_lain_ditolak_mengelola_mengubah_atau_mengkloning_lowongan_bukan_miliknya(): void
    {
        $kategori = KategoriKeahlian::create([
            'nama' => 'Desain Grafis',
            'aktif' => true,
        ]);

        $klienPemilik = User::create([
            'name' => 'Pemilik Lowongan',
            'email' => 'pemilik.dusk@jobmate.test',
            'password' => Hash::make('password'),
            'role' => Role::KLIEN,
            'status' => StatusAkun::AKTIF,
        ]);

        $profilPemilik = KlienProfile::create([
            'user_id' => $klienPemilik->id,
            'nama_organisasi' => 'Studio Pemilik',
            'jenis' => 'UMKM',
            'alamat' => 'Jakarta',
        ]);

        $klienAsing = User::create([
            'name' => 'Klien Asing',
            'email' => 'asing.dusk@jobmate.test',
            'password' => Hash::make('password'),
            'role' => Role::KLIEN,
            'status' => StatusAkun::AKTIF,
        ]);

        KlienProfile::create([
            'user_id' => $klienAsing->id,
            'nama_organisasi' => 'Studio Asing',
            'jenis' => 'UMKM',
            'alamat' => 'Surabaya',
        ]);

        $lowonganMilik = Lowongan::create([
            'klien_profile_id' => $profilPemilik->id,
            'kategori_id' => $kategori->id,
            'mode' => ModeLowongan::FREELANCE,
            'judul' => 'Desain Logo Eksklusif Pemilik',
            'deskripsi' => 'Lowongan yang tidak boleh diakses atau dikloning oleh klien lain.',
            'anggaran_min' => 1000000,
            'anggaran_maks' => 2000000,
            'tenggat' => Carbon::now()->addDays(5)->format('Y-m-d'),
            'status' => StatusLowongan::AKTIF,
            'waktu_terbit' => now(),
        ]);

        $this->browse(function (Browser $browser) use ($klienAsing, $lowonganMilik) {
            $this->loginViaBrowser($browser, $klienAsing);

            // 1. Di halaman kelola miliknya, lowongan Klien Pemilik tidak tampil
            $browser->visit('/lowongan/kelola')
                ->waitForText('Kelola Lowongan Kerja')
                ->assertDontSee($lowonganMilik->judul);

            // 2. Mengakses langsung halaman edit milik Klien lain harus ditolak 403
            $browser->visit('/lowongan/'.$lowonganMilik->id.'/edit')
                ->assertSee('403');

            // 3. Mencoba POST kloning ke lowongan Klien lain lewat browser session harus mengembalikan status 403
            $statusCode = $browser->script("
                const xsrf = decodeURIComponent(document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] || '');
                return fetch('/lowongan/{$lowonganMilik->id}/gandakan', {
                    method: 'POST',
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest',
                        'Accept': 'application/json',
                        'X-XSRF-TOKEN': xsrf
                    }
                }).then(r => r.status);
            ")[0];

            $this->assertEquals(403, $statusCode);
        });
    }
}
