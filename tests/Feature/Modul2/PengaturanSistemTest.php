<?php

declare(strict_types=1);

namespace Tests\Feature\Modul2;

use App\Models\User;
use App\Modules\Konfigurasi\Models\JenisDokumen;
use App\Modules\Konfigurasi\Models\Keahlian;
use App\Modules\Konfigurasi\Models\PengaturanSistem;
use App\Modules\Konfigurasi\Services\ConfigurationService;
use App\Modules\Lowongan\Models\KategoriKeahlian;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\LogAktivitas;
use App\Modules\Verifikasi\Enums\JalurVerifikasi;
use App\Modules\Verifikasi\Enums\StatusPengajuan;
use App\Modules\Verifikasi\Models\DokumenVerifikasi;
use App\Modules\Verifikasi\Models\PengajuanVerifikasi;
use Database\Seeders\JenisDokumenSeeder;
use Database\Seeders\PengaturanSistemSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PengaturanSistemTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
    }

    private function admin(): User
    {
        return User::factory()->create(['role' => Role::ADMIN]);
    }

    private function seedPengaturan(): void
    {
        app(PengaturanSistemSeeder::class)->run();
    }

    private function seedJenisDokumen(): void
    {
        app(JenisDokumenSeeder::class)->run();
    }

    public function test_admin_dapat_melihat_pengaturan_dan_master_data_di_halaman_react(): void
    {
        $this->withoutVite();
        $this->seedPengaturan();
        $this->seedJenisDokumen();

        $this->actingAs($this->admin())
            ->get(route('admin.konfigurasi.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/konfigurasi/index')
                ->has('pengaturan', 5)
                ->has('jenisDokumen', 5)
                ->has('kategoriKeahlian', 0)
                ->has('keahlian', 0)
                ->where('pengaturan.0.kunci', 'batas_konfirmasi_lamaran_hari')
            );
    }

    public function test_tamu_diarahkan_ke_login(): void
    {
        $this->get(route('admin.konfigurasi.index'))->assertRedirect(route('login'));
    }

    public function test_klien_dan_freelancer_tidak_dapat_mengelola_pengaturan(): void
    {
        foreach ([Role::KLIEN, Role::FREELANCER] as $role) {
            $user = User::factory()->create(['role' => $role]);

            $this->actingAs($user)
                ->get(route('admin.konfigurasi.index'))
                ->assertForbidden();

            $this->actingAs($user)
                ->post(route('admin.konfigurasi.jenis-dokumen.store'), [
                    'nama' => 'Dokumen non-admin',
                    'jalur' => 'akademik',
                    'wajib' => false,
                    'kelompok_alternatif' => null,
                    'aktif' => true,
                ])
                ->assertForbidden();

            $this->actingAs($user)
                ->post(route('admin.konfigurasi.keahlian.store'), [
                    'nama' => 'Skill terlarang',
                    'aktif' => true,
                ])
                ->assertForbidden();
        }
    }

    public function test_admin_dapat_menambah_jenis_dokumen_dan_audit_menyimpan_data_baru(): void
    {
        $this->seedJenisDokumen();
        $admin = $this->admin();

        $this->actingAs($admin)
            ->post(route('admin.konfigurasi.jenis-dokumen.store'), [
                'nama' => 'Surat Rekomendasi',
                'jalur' => 'profesional',
                'wajib' => false,
                'kelompok_alternatif' => null,
                'aktif' => true,
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $jenis = JenisDokumen::query()->where('nama', 'Surat Rekomendasi')->sole();
        $log = LogAktivitas::query()->where('aksi', 'TAMBAH_JENIS_DOKUMEN')->sole();

        $this->assertDatabaseHas('jenis_dokumen', [
            'id' => $jenis->id,
            'jalur' => 'profesional',
            'kelompok_alternatif' => null,
        ]);
        $this->assertNull($log->data_lama);
        $this->assertSame('Surat Rekomendasi', $log->data_baru['nama']);
        $this->assertSame(JenisDokumen::class, $log->entitas_tipe);
    }

    public function test_dokumen_wajib_dengan_kelompok_alternatif_ditolak(): void
    {
        $this->actingAs($this->admin())
            ->post(route('admin.konfigurasi.jenis-dokumen.store'), [
                'nama' => 'Dokumen ambigu',
                'jalur' => 'akademik',
                'wajib' => true,
                'kelompok_alternatif' => 'akademik_identitas',
                'aktif' => true,
            ])
            ->assertSessionHasErrors('kelompok_alternatif');

        $this->assertDatabaseMissing('jenis_dokumen', ['nama' => 'Dokumen ambigu']);
    }

    public function test_persyaratan_dokumen_terakhir_tidak_dapat_dinonaktifkan(): void
    {
        $jenis = JenisDokumen::query()->create([
            'nama' => 'Bukti Profesional',
            'jalur' => 'profesional',
            'wajib' => false,
            'kelompok_alternatif' => 'profesional_bukti',
            'aktif' => true,
        ]);

        $this->actingAs($this->admin())
            ->put(route('admin.konfigurasi.jenis-dokumen.update', $jenis->id), [
                'nama' => $jenis->nama,
                'jalur' => $jenis->jalur,
                'wajib' => false,
                'kelompok_alternatif' => 'profesional_bukti',
                'aktif' => false,
            ])
            ->assertSessionHasErrors('jalur');

        $this->assertDatabaseHas('jenis_dokumen', ['id' => $jenis->id, 'aktif' => true]);
        $this->assertDatabaseMissing('log_aktivitas', ['aksi' => 'UBAH_JENIS_DOKUMEN']);
    }

    public function test_jenis_dokumen_belum_terpakai_dapat_dihapus_secara_fisik_dan_diaudit(): void
    {
        $this->seedJenisDokumen();
        $jenis = JenisDokumen::query()->create([
            'nama' => 'Dokumen Opsional',
            'jalur' => 'profesional',
            'wajib' => false,
            'kelompok_alternatif' => null,
            'aktif' => true,
        ]);

        $this->actingAs($this->admin())
            ->delete(route('admin.konfigurasi.jenis-dokumen.destroy', $jenis->id))
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $log = LogAktivitas::query()->where('aksi', 'HAPUS_JENIS_DOKUMEN')->sole();

        $this->assertDatabaseMissing('jenis_dokumen', ['id' => $jenis->id]);
        $this->assertSame('Dokumen Opsional', $log->data_lama['nama']);
        $this->assertNull($log->data_baru);
    }

    public function test_jenis_dokumen_yang_sudah_dipakai_tidak_dapat_dihapus(): void
    {
        $this->seedJenisDokumen();
        $jenis = JenisDokumen::query()->firstOrFail();

        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $profil = FreelancerProfile::query()->create(['user_id' => $user->id]);
        $pengajuan = PengajuanVerifikasi::query()->create([
            'freelancer_profile_id' => $profil->id,
            'jalur' => JalurVerifikasi::AKADEMIK,
            'status' => StatusPengajuan::PENDING,
        ]);
        DokumenVerifikasi::query()->create([
            'pengajuan_verifikasi_id' => $pengajuan->id,
            'jenis_dokumen_id' => $jenis->id,
            'file_path' => 'verifikasi/uji.pdf',
        ]);

        $this->actingAs($this->admin())
            ->delete(route('admin.konfigurasi.jenis-dokumen.destroy', $jenis->id))
            ->assertSessionHasErrors('jenis_dokumen');

        $this->assertDatabaseHas('jenis_dokumen', ['id' => $jenis->id]);
    }

    public function test_admin_dapat_memperbarui_kategori_dan_audit_menyimpan_nilai_lama_baru(): void
    {
        $kategori = KategoriKeahlian::query()->create(['nama' => 'Desain']);
        $admin = $this->admin();

        $this->actingAs($admin)
            ->put(route('admin.konfigurasi.kategori-keahlian.update', $kategori->id), [
                'nama' => 'Desain Produk',
                'aktif' => false,
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $log = LogAktivitas::query()->where('aksi', 'UBAH_KATEGORI_KEAHLIAN')->sole();

        $this->assertDatabaseHas('kategori_keahlian', [
            'id' => $kategori->id,
            'nama' => 'Desain Produk',
            'aktif' => false,
        ]);
        $this->assertSame('Desain', $log->data_lama['nama']);
        $this->assertSame('Desain Produk', $log->data_baru['nama']);
        $this->assertSame(KategoriKeahlian::class, $log->entitas_tipe);
    }

    public function test_kategori_belum_dipakai_dapat_dihapus_secara_fisik(): void
    {
        $kategori = KategoriKeahlian::query()->create(['nama' => 'Belum Dipakai']);

        $this->actingAs($this->admin())
            ->delete(route('admin.konfigurasi.kategori-keahlian.destroy', $kategori->id))
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $this->assertDatabaseMissing('kategori_keahlian', ['id' => $kategori->id]);
        $this->assertDatabaseHas('log_aktivitas', [
            'aksi' => 'HAPUS_KATEGORI_KEAHLIAN',
            'entitas_id' => $kategori->id,
        ]);
    }

    public function test_kategori_yang_dipakai_lowongan_soft_deleted_tidak_dapat_dihapus(): void
    {
        $kategori = KategoriKeahlian::query()->create(['nama' => 'Kategori Terpakai']);
        $klien = User::factory()->create(['role' => Role::KLIEN]);
        $klienProfileId = DB::table('klien_profiles')->insertGetId([
            'user_id' => $klien->id,
            'nama_organisasi' => 'Organisasi Pengujian',
            'jenis' => 'UMKM',
            'alamat' => 'Alamat Pengujian',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        DB::table('lowongan')->insert([
            'klien_profile_id' => $klienProfileId,
            'kategori_id' => $kategori->id,
            'mode' => 'Freelance',
            'judul' => 'Lowongan Terhapus',
            'deskripsi' => 'Lowongan untuk pemeriksaan penggunaan master.',
            'anggaran_min' => '100000.00',
            'anggaran_maks' => '200000.00',
            'tenggat' => now()->addMonth()->toDateString(),
            'status' => 'ditutup',
            'created_at' => now(),
            'updated_at' => now(),
            'deleted_at' => now(),
        ]);

        $this->actingAs($this->admin())
            ->delete(route('admin.konfigurasi.kategori-keahlian.destroy', $kategori->id))
            ->assertSessionHasErrors('kategori_keahlian');

        $this->assertDatabaseHas('kategori_keahlian', ['id' => $kategori->id]);
    }

    public function test_admin_dapat_mengelola_master_skill_dan_audit_mencatat_perubahan(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)
            ->post(route('admin.konfigurasi.keahlian.store'), [
                'nama' => 'Product Design',
                'aktif' => true,
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $keahlian = Keahlian::query()->where('nama', 'Product Design')->sole();
        $this->assertDatabaseHas('log_aktivitas', [
            'aksi' => 'TAMBAH_KEAHLIAN',
            'entitas_tipe' => Keahlian::class,
            'entitas_id' => $keahlian->id,
        ]);

        $this->actingAs($admin)
            ->put(route('admin.konfigurasi.keahlian.update', $keahlian->id), [
                'nama' => 'UX Design',
                'aktif' => false,
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $log = LogAktivitas::query()->where('aksi', 'UBAH_KEAHLIAN')->sole();
        $this->assertSame('Product Design', $log->data_lama['nama']);
        $this->assertSame('UX Design', $log->data_baru['nama']);
        $this->assertFalse($log->data_baru['aktif']);

        $this->actingAs($admin)
            ->delete(route('admin.konfigurasi.keahlian.destroy', $keahlian->id))
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $this->assertDatabaseMissing('keahlian', ['id' => $keahlian->id]);
        $this->assertDatabaseHas('log_aktivitas', [
            'aksi' => 'HAPUS_KEAHLIAN',
            'entitas_id' => $keahlian->id,
        ]);
    }

    public function test_admin_tidak_dapat_menghapus_skill_yang_digunakan_profil(): void
    {
        $keahlian = Keahlian::query()->create(['nama' => 'Laravel']);
        $freelancer = User::factory()->create(['role' => Role::FREELANCER]);
        $profil = FreelancerProfile::query()->create(['user_id' => $freelancer->id]);
        $keahlian->freelancerProfiles()->attach($profil->id);

        $this->actingAs($this->admin())
            ->delete(route('admin.konfigurasi.keahlian.destroy', $keahlian->id))
            ->assertSessionHasErrors('keahlian');

        $this->assertDatabaseHas('keahlian', ['id' => $keahlian->id]);
    }

    public function test_skill_terpakai_dapat_dinonaktifkan_dan_diaktifkan_kembali_tanpa_menghapus_pemakaian(): void
    {
        $keahlian = Keahlian::query()->create(['nama' => 'Laravel']);
        $freelancer = User::factory()->create(['role' => Role::FREELANCER]);
        $profil = FreelancerProfile::query()->create(['user_id' => $freelancer->id]);
        $keahlian->freelancerProfiles()->attach($profil->id);
        $admin = $this->admin();

        $this->actingAs($admin)
            ->put(route('admin.konfigurasi.keahlian.update', $keahlian->id), [
                'nama' => $keahlian->nama,
                'aktif' => false,
            ])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('keahlian', ['id' => $keahlian->id, 'aktif' => false]);
        $this->assertDatabaseHas('freelancer_keahlian', [
            'freelancer_profile_id' => $profil->id,
            'keahlian_id' => $keahlian->id,
        ]);

        $this->actingAs($admin)
            ->put(route('admin.konfigurasi.keahlian.update', $keahlian->id), [
                'nama' => $keahlian->nama,
                'aktif' => true,
            ])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('keahlian', ['id' => $keahlian->id, 'aktif' => true]);
        $this->assertDatabaseHas('freelancer_keahlian', [
            'freelancer_profile_id' => $profil->id,
            'keahlian_id' => $keahlian->id,
        ]);
    }

    public function test_nama_master_skill_harus_unik(): void
    {
        Keahlian::query()->create(['nama' => 'Laravel']);

        $this->actingAs($this->admin())
            ->post(route('admin.konfigurasi.keahlian.store'), [
                'nama' => 'Laravel',
                'aktif' => true,
            ])
            ->assertSessionHasErrors('nama');

        $this->assertDatabaseCount('keahlian', 1);
    }

    public function test_nama_master_skill_normalisasi_spasi_dan_tidak_membedakan_huruf_besar_kecil(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)
            ->post(route('admin.konfigurasi.keahlian.store'), [
                'nama' => '  Product   Design  ',
                'aktif' => true,
            ])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('keahlian', ['nama' => 'Product Design']);

        $this->actingAs($admin)
            ->post(route('admin.konfigurasi.keahlian.store'), [
                'nama' => 'product design',
                'aktif' => true,
            ])
            ->assertSessionHasErrors('nama');

        $this->assertDatabaseCount('keahlian', 1);
    }

    public function test_admin_dapat_memperbarui_nilai_dan_audit_menyimpan_nilai_lama_baru(): void
    {
        $this->seedPengaturan();
        $admin = $this->admin();
        $kunci = 'batas_setoran_escrow_hari';

        $this->actingAs($admin)
            ->put(route('admin.konfigurasi.update', $kunci), ['nilai' => '3'])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $this->assertDatabaseHas('pengaturan_sistem', ['kunci' => $kunci, 'nilai' => '3']);
        $log = LogAktivitas::query()->where('aksi', 'UBAH_PENGATURAN_SISTEM')->sole();
        $this->assertSame('2', $log->data_lama['nilai']);
        $this->assertSame('3', $log->data_baru['nilai']);
        $this->assertSame(PengaturanSistem::class, $log->entitas_tipe);
    }

    public function test_validasi_menolak_nilai_hari_kosong_nol_negatif_dan_non_integer(): void
    {
        $this->seedPengaturan();

        foreach (['', '0', '-1', '1.5'] as $nilai) {
            $this->actingAs($this->admin())
                ->put(route('admin.konfigurasi.update', 'batas_setoran_escrow_hari'), ['nilai' => $nilai])
                ->assertSessionHasErrors('nilai');
        }
    }

    public function test_validasi_persentase_menggunakan_desimal_dan_menolak_di_luar_rentang(): void
    {
        $this->seedPengaturan();
        $service = app(ConfigurationService::class);

        $this->assertSame('5.00', $service->baca('biaya_layanan_klien_persen'));
        $this->assertSame('0.25', $service->validasiNilai('biaya_layanan_klien_persen', '0.25'));
        $this->assertSame('100', $service->validasiNilai('biaya_layanan_klien_persen', '100'));

        foreach (['', '-0.01', '100.01', 'teks'] as $nilai) {
            $this->actingAs($this->admin())
                ->put(route('admin.konfigurasi.update', 'biaya_layanan_klien_persen'), ['nilai' => $nilai])
                ->assertSessionHasErrors('nilai');
        }
    }

    public function test_kunci_tidak_dikenal_ditolak(): void
    {
        $this->actingAs($this->admin())
            ->put(route('admin.konfigurasi.update', 'kunci_tidak_dikenal'), ['nilai' => '1'])
            ->assertSessionHasErrors('kunci');
    }

    public function test_seeder_idempoten_dan_tidak_menimpa_nilai_admin(): void
    {
        $seeder = app(PengaturanSistemSeeder::class);
        $seeder->run();
        $seeder->run();

        $service = app(ConfigurationService::class);
        $service->perbarui('biaya_layanan_klien_persen', '7.25', $this->admin());

        $seeder->run();

        $this->assertDatabaseCount('pengaturan_sistem', 5);
        $this->assertDatabaseHas('pengaturan_sistem', [
            'kunci' => 'biaya_layanan_klien_persen',
            'nilai' => '7.25',
        ]);
    }

    public function test_baca_banyak_menggunakan_satu_query_dan_mengembalikan_tipe_yang_tepat(): void
    {
        $this->seedPengaturan();
        DB::enableQueryLog();
        DB::flushQueryLog();

        $nilai = app(ConfigurationService::class)->bacaBanyak([
            'biaya_layanan_klien_persen',
            'retensi_dokumen_hari',
        ]);

        $queryCount = collect(DB::getQueryLog())
            ->filter(fn (array $query): bool => str_contains(strtolower($query['query']), 'pengaturan_sistem'))
            ->count();
        DB::disableQueryLog();

        $this->assertSame(1, $queryCount);
        $this->assertSame('5.00', $nilai['biaya_layanan_klien_persen']);
        $this->assertSame(180, $nilai['retensi_dokumen_hari']);
    }
}
