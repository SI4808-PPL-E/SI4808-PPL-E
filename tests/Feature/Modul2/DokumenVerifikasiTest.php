<?php

declare(strict_types=1);

namespace Tests\Feature\Modul2;

use App\Models\User;
use App\Modules\Konfigurasi\Models\JenisDokumen;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\LogAktivitas;
use App\Modules\Shared\Services\PrivateFileCleanupService;
use App\Modules\Verifikasi\Enums\JalurVerifikasi;
use App\Modules\Verifikasi\Enums\StatusPengajuan;
use App\Modules\Verifikasi\Models\DokumenVerifikasi;
use App\Modules\Verifikasi\Models\PengajuanVerifikasi;
use App\Modules\Verifikasi\Services\DokumenVerifikasiService;
use Database\Seeders\JenisDokumenSeeder;
use Database\Seeders\PengaturanSistemSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Assert;
use Mockery;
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
                ->has('dokumen.data', 4)
                ->where('dokumen.total', 4)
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
                ->has('dokumen.data', 1)
                ->where('dokumen.data.0.kategori', 'kedaluwarsa')
                ->where('filter.kategori', 'kedaluwarsa')
            );

        $this->actingAs($this->admin())
            ->get(route('admin.dokumen.index', ['kategori' => 'tidak_dikenal']))
            ->assertSessionHasErrors('kategori');
    }

    public function test_daftar_dokumen_memakai_paginasi_dan_mempertahankan_filter(): void
    {
        foreach (range(1, 26) as $number) {
            $this->buatDokumen(
                $this->buatPengajuan(),
                "verifikasi/kedaluwarsa-{$number}.pdf",
                now()->subDay()->toDateString()
            );
        }

        $admin = $this->admin();

        $this->actingAs($admin)
            ->get(route('admin.dokumen.index', ['kategori' => 'kedaluwarsa']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('dokumen.data', 25)
                ->where('dokumen.total', 26)
                ->where('dokumen.current_page', 1)
                ->where('filter.kategori', 'kedaluwarsa')
            );

        $this->actingAs($admin)
            ->get(route('admin.dokumen.index', ['kategori' => 'kedaluwarsa', 'page' => 2]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('dokumen.data', 1)
                ->where('dokumen.total', 26)
                ->where('dokumen.current_page', 2)
                ->where('dokumen.data.0.kategori', 'kedaluwarsa')
                ->where('filter.kategori', 'kedaluwarsa')
            );
    }

    public function test_menghapus_baris_terakhir_di_halaman_mengarahkan_ke_halaman_valid(): void
    {
        $dokumenTerakhir = null;

        foreach (range(1, 26) as $number) {
            $dokumenTerakhir = $this->buatDokumen(
                $this->buatPengajuan(),
                "verifikasi/halaman-terakhir-{$number}.pdf",
                now()->subDay()->toDateString()
            );
        }

        $admin = $this->admin();
        $urlHalamanKedua = route('admin.dokumen.index', ['kategori' => 'kedaluwarsa', 'page' => 2]);

        $this->actingAs($admin)
            ->from($urlHalamanKedua)
            ->delete(route('admin.dokumen.hapus', $dokumenTerakhir->id))
            ->assertRedirect(route('admin.dokumen.index', ['kategori' => 'kedaluwarsa', 'page' => 2]));

        $this->actingAs($admin)
            ->get($urlHalamanKedua)
            ->assertRedirect(route('admin.dokumen.index', ['kategori' => 'kedaluwarsa', 'page' => 1]));

        $this->actingAs($admin)
            ->get(route('admin.dokumen.index', ['kategori' => 'kedaluwarsa', 'page' => 1]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('dokumen.data', 25)
                ->where('dokumen.total', 25)
                ->where('dokumen.current_page', 1)
            );
    }

    public function test_admin_dapat_mengunduh_berkas_privat(): void
    {
        $dokumen = $this->buatDokumen($this->buatPengajuan(), 'verifikasi/ktm-rani.pdf');

        $response = $this->actingAs($this->admin())
            ->get(route('admin.dokumen.unduh', $dokumen->id))
            ->assertOk()
            ->assertDownload('ktm-rani.pdf');

        $this->assertTrue($response->headers->hasCacheControlDirective('private'));
        $this->assertTrue($response->headers->hasCacheControlDirective('no-store'));
        $response->assertHeader('X-Content-Type-Options', 'nosniff');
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

    public function test_scheduler_menandai_dokumen_kedaluwarsa_dan_lewat_retensi_secara_idempoten(): void
    {
        $this->travelTo(now()->startOfDay()->addHours(12));

        $kedaluwarsa = $this->buatDokumen(
            $this->buatPengajuan(),
            'verifikasi/kedaluwarsa-terjadwal.pdf',
            today()->subDay()->toDateString()
        );
        $lewatRetensi = $this->buatDokumen(
            $this->buatPengajuan(StatusPengajuan::APPROVED, now()->subDays(181)->toIso8601String()),
            'verifikasi/lewat-retensi-terjadwal.pdf'
        );
        $tidakValid = $this->buatDokumen(
            $this->buatPengajuan(StatusPengajuan::REJECTED, now()->subDays(2)->toIso8601String()),
            'verifikasi/tidak-valid-terjadwal.pdf',
            today()->subDay()->toDateString()
        );
        $belumKedaluwarsa = $this->buatDokumen(
            $this->buatPengajuan(),
            'verifikasi/masih-aktif-terjadwal.pdf',
            today()->addDay()->toDateString()
        );

        $this->artisan('verifikasi:mark-document-statuses')
            ->expectsOutput('Penandaan dokumen: 1 kedaluwarsa, 1 lewat retensi, 0 penandaan dibersihkan.')
            ->assertExitCode(0);

        $this->assertNotNull($kedaluwarsa->fresh()->kedaluwarsa_ditandai_pada);
        $this->assertNotNull($lewatRetensi->fresh()->lewat_retensi_ditandai_pada);
        $this->assertNull($tidakValid->fresh()->kedaluwarsa_ditandai_pada);
        $this->assertNull($belumKedaluwarsa->fresh()->kedaluwarsa_ditandai_pada);
        $this->assertDatabaseCount('log_aktivitas', 2);

        $this->artisan('verifikasi:mark-document-statuses')
            ->expectsOutput('Penandaan dokumen: 0 kedaluwarsa, 0 lewat retensi, 0 penandaan dibersihkan.')
            ->assertExitCode(0);

        $this->assertDatabaseCount('log_aktivitas', 2);
    }

    public function test_scheduler_menghapus_penandaan_lama_saat_kategori_dokumen_berubah(): void
    {
        $this->travelTo(now()->startOfDay()->addHours(12));

        $dokumen = $this->buatDokumen(
            $this->buatPengajuan(StatusPengajuan::APPROVED, now()->subDays(181)->toIso8601String()),
            'verifikasi/perubahan-kategori.pdf'
        );

        $this->artisan('verifikasi:mark-document-statuses')
            ->expectsOutput('Penandaan dokumen: 0 kedaluwarsa, 1 lewat retensi, 0 penandaan dibersihkan.')
            ->assertExitCode(0);

        $dokumen->update(['kedaluwarsa' => today()->subDay()->toDateString()]);

        $this->artisan('verifikasi:mark-document-statuses')
            ->expectsOutput('Penandaan dokumen: 1 kedaluwarsa, 0 lewat retensi, 1 penandaan dibersihkan.')
            ->assertExitCode(0);

        $dokumen->refresh();
        $this->assertNotNull($dokumen->kedaluwarsa_ditandai_pada);
        $this->assertNull($dokumen->lewat_retensi_ditandai_pada);
        $this->assertDatabaseCount('log_aktivitas', 3);
        $this->assertDatabaseHas('log_aktivitas', ['aksi' => 'HAPUS_TANDA_DOKUMEN_LEWAT_RETENSI']);
    }

    public function test_service_hapus_baris_terakhir_memperbarui_paginasi_dan_ringkasan(): void
    {
        $dokumenTerakhir = null;

        foreach (range(1, 26) as $number) {
            $dokumenTerakhir = $this->buatDokumen(
                $this->buatPengajuan(),
                "verifikasi/service-page-{$number}.pdf",
                now()->subDay()->toDateString()
            );
        }

        $service = app(DokumenVerifikasiService::class);
        $this->assertSame(2, $service->daftar('kedaluwarsa')->lastPage());
        $this->assertSame(26, $service->ringkasan()['kedaluwarsa']);

        $service->hapus($this->admin(), $dokumenTerakhir);

        $halamanSetelahHapus = $service->daftar('kedaluwarsa');
        $this->assertSame(1, $halamanSetelahHapus->lastPage());
        $this->assertSame(25, $halamanSetelahHapus->total());
        $this->assertSame(25, $service->ringkasan()['kedaluwarsa']);
        Storage::disk('local')->assertMissing('verifikasi/service-page-26.pdf');
    }

    public function test_service_hapus_dokumen_gagal_hapus_fisik_mencatat_cleanup_dan_melempar_validasi(): void
    {
        $disk = Storage::fake('local');
        $path = 'verifikasi/gagal-hapus-fisik.pdf';
        $dokumen = $this->buatDokumen($this->buatPengajuan(), $path, now()->subDay()->toDateString());

        $diskGagal = Mockery::mock($disk);
        $diskGagal->shouldReceive('exists')->with($path)->andReturnTrue();
        $diskGagal->shouldReceive('delete')->once()->with($path)->andReturnFalse();
        Storage::set('local', $diskGagal);

        try {
            app(DokumenVerifikasiService::class)->hapus($this->admin(), $dokumen);
            $this->fail('Service seharusnya melempar ValidationException saat penghapusan fisik gagal.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('dokumen', $exception->errors());
        }

        $this->assertDatabaseMissing('dokumen_verifikasi', ['id' => $dokumen->id]);
        $this->assertDatabaseHas('private_file_deletions', ['file_path' => $path, 'attempts' => 1]);
        $this->assertDatabaseHas('log_aktivitas', ['aksi' => 'HAPUS_DOKUMEN_VERIFIKASI', 'entitas_id' => $dokumen->id]);
        $disk->assertExists($path);

        Storage::set('local', $disk);
        $this->assertSame(1, app(PrivateFileCleanupService::class)->retryPending());
        $disk->assertMissing($path);
        $this->assertDatabaseEmpty('private_file_deletions');
    }
}
