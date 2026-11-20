<?php

declare(strict_types=1);

namespace Tests\Feature\Modul2;

use App\Models\User;
use App\Modules\Konfigurasi\Models\JenisDokumen;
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
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DokumenVerifikasiTest extends TestCase
{
    use RefreshDatabase;

    private JenisDokumen $jenis;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('local');
        app(PengaturanSistemSeeder::class)->run();
        app(JenisDokumenSeeder::class)->run();

        $this->jenis = JenisDokumen::query()->where('nama', 'KTM')->sole();
    }

    private function admin(): User
    {
        return User::factory()->admin()->create();
    }

    private function buatPengajuan(
        StatusPengajuan $status = StatusPengajuan::PENDING,
        ?string $waktuTinjau = null
    ): PengajuanVerifikasi {
        $user = User::factory()->create(['role' => Role::FREELANCER]);

        $profil = FreelancerProfile::query()->create([
            'user_id' => $user->id,
            'jalur_verifikasi' => JalurVerifikasi::AKADEMIK->value,
            'total_bulan_pengalaman' => 8,
        ]);

        return PengajuanVerifikasi::query()->create([
            'freelancer_profile_id' => $profil->id,
            'jalur' => JalurVerifikasi::AKADEMIK,
            'status' => $status,
            'waktu_tinjau' => $waktuTinjau,
        ]);
    }

    private function buatDokumen(
        PengajuanVerifikasi $pengajuan,
        string $path,
        ?string $kedaluwarsa = null,
        bool $tulisBerkas = true
    ): DokumenVerifikasi {
        if ($tulisBerkas) {
            Storage::disk('local')->put($path, '%PDF-1.4 dokumen uji');
        }

        return DokumenVerifikasi::query()->create([
            'pengajuan_verifikasi_id' => $pengajuan->id,
            'jenis_dokumen_id' => $this->jenis->id,
            'file_path' => $path,
            'kedaluwarsa' => $kedaluwarsa,
        ]);
    }

    public function test_tamu_diarahkan_ke_login(): void
    {
        $this->get(route('admin.dokumen.index'))->assertRedirect(route('login'));
    }

    public function test_freelancer_dan_klien_tidak_dapat_mengakses_dokumen(): void
    {
        $dokumen = $this->buatDokumen($this->buatPengajuan(), 'verifikasi/lindung.pdf');

        foreach ([Role::FREELANCER, Role::KLIEN] as $role) {
            $user = User::factory()->create(['role' => $role]);

            $this->actingAs($user)->get(route('admin.dokumen.index'))->assertForbidden();
            $this->actingAs($user)->get(route('admin.dokumen.unduh', $dokumen->id))->assertForbidden();
            $this->actingAs($user)->delete(route('admin.dokumen.hapus', $dokumen->id))->assertForbidden();
        }

        Storage::disk('local')->assertExists('verifikasi/lindung.pdf');
        $this->assertDatabaseHas('dokumen_verifikasi', ['id' => $dokumen->id]);
    }

    public function test_daftar_dokumen_mengklasifikasikan_status_dan_ringkasan(): void
    {
        $this->buatDokumen($this->buatPengajuan(), 'verifikasi/aktif.pdf', now()->addYear()->toDateString());
        $this->buatDokumen(
            $this->buatPengajuan(),
            'verifikasi/kedaluwarsa.pdf',
            now()->subDay()->toDateString()
        );
        $this->buatDokumen(
            $this->buatPengajuan(StatusPengajuan::REJECTED, now()->subDay()->toIso8601String()),
            'verifikasi/ditolak.pdf'
        );
        $this->buatDokumen(
            $this->buatPengajuan(StatusPengajuan::APPROVED, now()->subDays(200)->toIso8601String()),
            'verifikasi/retensi.pdf'
        );

        $this->actingAs($this->admin())
            ->get(route('admin.dokumen.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/dokumen/index')
                ->has('dokumen', 4)
                ->where('ringkasan.aktif', 1)
                ->where('ringkasan.kedaluwarsa', 1)
                ->where('ringkasan.tidak_valid', 1)
                ->where('ringkasan.lewat_retensi', 1)
                ->where('ringkasan.total', 4)
                ->where('filter.kategori', null)
            );
    }

    public function test_filter_kategori_hanya_menampilkan_dokumen_terkait(): void
    {
        $this->buatDokumen($this->buatPengajuan(), 'verifikasi/aktif.pdf');
        $this->buatDokumen(
            $this->buatPengajuan(),
            'verifikasi/kedaluwarsa.pdf',
            now()->subDay()->toDateString()
        );

        $this->actingAs($this->admin())
            ->get(route('admin.dokumen.index', ['kategori' => 'kedaluwarsa']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('dokumen', 1)
                ->where('dokumen.0.kategori', 'kedaluwarsa')
                ->where('filter.kategori', 'kedaluwarsa')
            );

        $this->actingAs($this->admin())
            ->get(route('admin.dokumen.index', ['kategori' => 'tidak_dikenal']))
            ->assertSessionHasErrors('kategori');
    }

    public function test_admin_dapat_mengunduh_berkas_privat(): void
    {
        $dokumen = $this->buatDokumen($this->buatPengajuan(), 'verifikasi/ktm-rani.pdf');

        $this->actingAs($this->admin())
            ->get(route('admin.dokumen.unduh', $dokumen->id))
            ->assertOk()
            ->assertDownload('ktm-rani.pdf');
    }

    public function test_unduhan_berkas_yang_hilang_menghasilkan_404(): void
    {
        $dokumen = $this->buatDokumen($this->buatPengajuan(), 'verifikasi/hilang.pdf', tulisBerkas: false);

        $this->actingAs($this->admin())
            ->get(route('admin.dokumen.unduh', $dokumen->id))
            ->assertNotFound();
    }

    public function test_hapus_dokumen_menghapus_berkas_fisik_dan_mencatat_audit(): void
    {
        $dokumen = $this->buatDokumen(
            $this->buatPengajuan(),
            'verifikasi/akan-dihapus.pdf',
            now()->subYear()->toDateString()
        );

        $this->actingAs($this->admin())
            ->delete(route('admin.dokumen.hapus', $dokumen->id))
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $this->assertDatabaseMissing('dokumen_verifikasi', ['id' => $dokumen->id]);
        Storage::disk('local')->assertMissing('verifikasi/akan-dihapus.pdf');

        $log = LogAktivitas::query()->where('aksi', 'HAPUS_DOKUMEN_VERIFIKASI')->sole();
        $this->assertSame('verifikasi/akan-dihapus.pdf', $log->data_lama['file_path']);
        $this->assertNull($log->data_baru);
    }
}
