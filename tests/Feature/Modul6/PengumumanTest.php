<?php

declare(strict_types=1);

namespace Tests\Feature\Modul6;

use App\Models\User;
use App\Modules\Dashboard\Services\DashboardService;
use App\Modules\Pengumuman\Services\PengumumanService;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\Pengumuman;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Tests\TestCase;

class PengumumanTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['role' => Role::ADMIN]);
    }

    private function dataValid(array $ubah = []): array
    {
        return array_merge([
            'judul' => 'Pemeliharaan Sistem',
            'isi' => 'Platform akan dipelihara pada akhir pekan.',
            'target' => 'Semua',
            'tanggal_mulai' => now()->toDateString(),
            'tanggal_selesai' => now()->addDays(7)->toDateString(),
        ], $ubah);
    }

    public function test_admin_dapat_membuat_pengumuman_dengan_banner(): void
    {
        Storage::fake('local');

        $this->actingAs($this->admin())
            ->post(route('admin.pengumuman.store'), $this->dataValid([
                'banner' => UploadedFile::fake()->image('banner.jpg')->size(500),
            ]))
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $pengumuman = Pengumuman::first();
        $this->assertNotNull($pengumuman);
        $this->assertSame('Aktif', $pengumuman->status);
        Storage::disk('local')->assertExists($pengumuman->banner_path);
    }

    public function test_banner_lebih_dari_2mb_ditolak(): void
    {
        Storage::fake('local');

        $this->actingAs($this->admin())
            ->post(route('admin.pengumuman.store'), $this->dataValid([
                'banner' => UploadedFile::fake()->image('banner.jpg')->size(3000),
            ]))
            ->assertSessionHasErrors('banner');

        $this->assertDatabaseCount('pengumuman', 0);
    }

    public static function perubahanPengumuman(): array
    {
        return [
            'buat' => ['buat'],
            'ganti banner' => ['ganti'],
            'lepas banner' => ['lepas'],
            'ubah status' => ['status'],
            'hapus pengumuman' => ['hapus'],
        ];
    }

    #[DataProvider('perubahanPengumuman')]
    public function test_kegagalan_audit_mempertahankan_data_dan_file_sebelumnya(string $aksi): void
    {
        $disk = Storage::fake('local');
        $admin = $this->admin();
        $pengumuman = $aksi === 'buat' ? null : app(PengumumanService::class)->buat(
            $admin, $this->dataValid(), UploadedFile::fake()->image('lama.jpg')
        );
        $sebelum = $pengumuman?->fresh()->getAttributes();
        $fileSebelum = $disk->allFiles();
        $this->mock(LogAktivitasService::class)->shouldReceive('catat')->once()->andThrow(new RuntimeException('Audit QA gagal.'));
        $service = app(PengumumanService::class);
        $judulBaru = $this->dataValid(['judul' => 'Judul baru']);

        try {
            match ($aksi) {
                'buat' => $service->buat($admin, $judulBaru, UploadedFile::fake()->image('baru.jpg')),
                'ganti' => $service->ubah($admin, $pengumuman, $judulBaru, UploadedFile::fake()->image('baru.jpg')),
                'lepas' => $service->ubah($admin, $pengumuman, $judulBaru, null, true),
                'status' => $service->ubahStatus($admin, $pengumuman),
                'hapus' => $service->hapus($admin, $pengumuman),
            };
            $this->fail('Kegagalan audit harus diteruskan.');
        } catch (RuntimeException $exception) {
            $this->assertSame('Audit QA gagal.', $exception->getMessage());
        }

        $this->assertDatabaseCount('pengumuman', $pengumuman === null ? 0 : 1);
        $this->assertSame($sebelum, $pengumuman?->fresh()?->getAttributes());
        $this->assertSame($fileSebelum, $disk->allFiles());
    }

    public function test_tanggal_selesai_sebelum_tanggal_mulai_ditolak(): void
    {
        $this->actingAs($this->admin())
            ->post(route('admin.pengumuman.store'), $this->dataValid([
                'tanggal_mulai' => now()->toDateString(),
                'tanggal_selesai' => now()->subDay()->toDateString(),
            ]))
            ->assertSessionHasErrors('tanggal_selesai');

        $this->assertDatabaseCount('pengumuman', 0);
    }

    public function test_selain_admin_tidak_dapat_mengelola_pengumuman(): void
    {
        $freelancer = User::factory()->create(['role' => Role::FREELANCER]);

        $this->actingAs($freelancer)->get(route('admin.pengumuman.index'))->assertForbidden();
        $this->actingAs($freelancer)->post(route('admin.pengumuman.store'), $this->dataValid())->assertForbidden();

        $this->assertDatabaseCount('pengumuman', 0);
    }

    public function test_pengumuman_nonaktif_tidak_tampil_di_dashboard(): void
    {
        $admin = $this->admin();
        $this->actingAs($admin)->post(route('admin.pengumuman.store'), $this->dataValid());
        $pengumuman = Pengumuman::firstOrFail();

        $dashboard = app(DashboardService::class);
        $this->assertCount(1, $dashboard->getActiveAnnouncementsForRole('Freelancer'));

        $this->actingAs($admin)->patch(route('admin.pengumuman.status', $pengumuman))->assertRedirect();

        $this->assertSame('Nonaktif', $pengumuman->fresh()->status);
        $this->assertCount(0, $dashboard->getActiveAnnouncementsForRole('Freelancer'));
    }

    public function test_pengumuman_untuk_klien_tidak_tampil_ke_freelancer(): void
    {
        $this->actingAs($this->admin())->post(route('admin.pengumuman.store'), $this->dataValid(['target' => 'Klien']));

        $dashboard = app(DashboardService::class);
        $this->assertCount(1, $dashboard->getActiveAnnouncementsForRole('Klien'));
        $this->assertCount(0, $dashboard->getActiveAnnouncementsForRole('Freelancer'));
    }

    public function test_hapus_pengumuman_ikut_menghapus_berkas_banner(): void
    {
        Storage::fake('local');
        $admin = $this->admin();

        $this->actingAs($admin)->post(route('admin.pengumuman.store'), $this->dataValid([
            'banner' => UploadedFile::fake()->image('banner.png')->size(300),
        ]));
        $pengumuman = Pengumuman::firstOrFail();
        $path = $pengumuman->banner_path;

        $this->actingAs($admin)->delete(route('admin.pengumuman.destroy', $pengumuman))->assertRedirect();

        $this->assertDatabaseMissing('pengumuman', ['id' => $pengumuman->id]);
        Storage::disk('local')->assertMissing($path);
    }
}
