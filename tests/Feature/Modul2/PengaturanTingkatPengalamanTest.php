<?php

declare(strict_types=1);

namespace Tests\Feature\Modul2;

use App\Models\User;
use App\Modules\Konfigurasi\Services\ConfigurationService;
use App\Modules\Profil\Models\TingkatPengalaman;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\LogAktivitas;
use Carbon\CarbonImmutable;
use Database\Seeders\TingkatPengalamanSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PengaturanTingkatPengalamanTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(TingkatPengalamanSeeder::class);
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        CarbonImmutable::setTestNow();

        parent::tearDown();
    }

    public function test_admin_melihat_tingkat_dan_kuota_efektif_di_halaman_konfigurasi(): void
    {
        $this->withoutVite();

        $this->actingAs($this->admin())
            ->get(route('admin.konfigurasi.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/konfigurasi/index')
                ->has('tingkatPengalaman', 3)
                ->where('tingkatPengalaman.0.nama', 'Pemula')
                ->where('tingkatPengalaman.0.kuota_lamaran_harian', 10)
                ->where('tingkatPengalaman.0.kuota_berikutnya', null)
            );
    }

    public function test_perubahan_kuota_dijadwalkan_pada_tengah_malam_wib_dan_dicatat(): void
    {
        $this->setNow('2026-12-11 13:30:00');
        $admin = $this->admin();
        $tingkat = $this->tingkat('Pemula');

        $this->actingAs($admin)
            ->put(route('admin.konfigurasi.tingkat.update', $tingkat->id), [
                'rentang_bulan_min' => 0,
                'rentang_bulan_max' => 12,
                'kuota_lamaran_harian' => 15,
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $tingkat->refresh();
        $this->assertSame(10, $tingkat->kuota_lamaran_harian);
        $this->assertSame(15, $tingkat->kuota_berikutnya);
        $this->assertSame('2026-12-12 00:00:00', $tingkat->berlaku_mulai?->setTimezone('Asia/Jakarta')->format('Y-m-d H:i:s'));
        $this->assertSame(10, app(ConfigurationService::class)->bacaKuotaLamaranHarian($tingkat->id));

        $log = LogAktivitas::query()->where('aksi', 'UBAH_TINGKAT_PENGALAMAN')->sole();
        $this->assertSame(10, $log->data_lama['kuota_lamaran_harian']);
        $this->assertSame(15, $log->data_baru['kuota_berikutnya']);
        $this->assertSame(TingkatPengalaman::class, $log->entitas_tipe);

        $this->setNow('2026-12-11 16:59:59');
        $this->assertSame(10, app(ConfigurationService::class)->bacaKuotaLamaranHarian($tingkat->id));

        $this->setNow('2026-12-11 17:00:00');
        $this->assertSame(15, app(ConfigurationService::class)->bacaKuotaLamaranHarian($tingkat->id));
    }

    public function test_perubahan_kuota_tertunda_dapat_diganti_atau_dibatalkan(): void
    {
        $this->setNow('2026-12-11 13:30:00');
        $admin = $this->admin();
        $tingkat = $this->tingkat('Pemula');

        $this->actingAs($admin)
            ->put(route('admin.konfigurasi.tingkat.update', $tingkat->id), [
                'rentang_bulan_min' => 0,
                'rentang_bulan_max' => 12,
                'kuota_lamaran_harian' => 15,
            ])
            ->assertSessionHasNoErrors();

        $this->actingAs($admin)
            ->put(route('admin.konfigurasi.tingkat.update', $tingkat->id), [
                'rentang_bulan_min' => 0,
                'rentang_bulan_max' => 12,
                'kuota_lamaran_harian' => 20,
            ])
            ->assertSessionHasNoErrors();

        $tingkat->refresh();
        $this->assertSame(10, $tingkat->kuota_lamaran_harian);
        $this->assertSame(20, $tingkat->kuota_berikutnya);
        $waktuBerlaku = $tingkat->berlaku_mulai?->toIso8601String();

        $this->actingAs($admin)
            ->put(route('admin.konfigurasi.tingkat.update', $tingkat->id), [
                'rentang_bulan_min' => 0,
                'rentang_bulan_max' => 12,
                'kuota_lamaran_harian' => 10,
            ])
            ->assertSessionHasNoErrors();

        $tingkat->refresh();
        $this->assertSame(10, $tingkat->kuota_lamaran_harian);
        $this->assertNull($tingkat->kuota_berikutnya);
        $this->assertNull($tingkat->berlaku_mulai);
        $this->assertNotSame($waktuBerlaku, $tingkat->berlaku_mulai?->toIso8601String());
    }

    public function test_rentang_tingkat_yang_tumpang_tindih_ditolak_dan_data_tidak_berubah(): void
    {
        $tingkat = $this->tingkat('Menengah');

        $this->actingAs($this->admin())
            ->put(route('admin.konfigurasi.tingkat.update', $tingkat->id), [
                'rentang_bulan_min' => 12,
                'rentang_bulan_max' => 24,
                'kuota_lamaran_harian' => 5,
            ])
            ->assertSessionHasErrors('rentang_bulan_min');

        $this->assertDatabaseHas('tingkat_pengalaman', [
            'id' => $tingkat->id,
            'rentang_bulan_min' => 13,
            'rentang_bulan_max' => 24,
            'kuota_lamaran_harian' => 5,
        ]);
        $this->assertDatabaseMissing('log_aktivitas', ['aksi' => 'UBAH_TINGKAT_PENGALAMAN']);
    }

    public function test_batas_maksimum_rentang_tidak_boleh_di_bawah_minimum(): void
    {
        $tingkat = $this->tingkat('Pemula');

        $this->actingAs($this->admin())
            ->put(route('admin.konfigurasi.tingkat.update', $tingkat->id), [
                'rentang_bulan_min' => 8,
                'rentang_bulan_max' => 7,
                'kuota_lamaran_harian' => 10,
            ])
            ->assertSessionHasErrors('rentang_bulan_max');

        $this->assertDatabaseHas('tingkat_pengalaman', [
            'id' => $tingkat->id,
            'rentang_bulan_min' => 0,
            'rentang_bulan_max' => 12,
        ]);
    }

    public function test_hanya_admin_dapat_mengubah_tingkat_pengalaman(): void
    {
        $tingkat = $this->tingkat('Pemula');
        $freelancer = User::factory()->create(['role' => Role::FREELANCER]);

        $this->actingAs($freelancer)
            ->put(route('admin.konfigurasi.tingkat.update', $tingkat->id), [
                'rentang_bulan_min' => 0,
                'rentang_bulan_max' => 12,
                'kuota_lamaran_harian' => 15,
            ])
            ->assertForbidden();

        $this->assertDatabaseHas('tingkat_pengalaman', [
            'id' => $tingkat->id,
            'kuota_lamaran_harian' => 10,
        ]);
    }

    private function admin(): User
    {
        return User::factory()->create(['role' => Role::ADMIN]);
    }

    private function tingkat(string $nama): TingkatPengalaman
    {
        return TingkatPengalaman::query()->where('nama', $nama)->sole();
    }

    private function setNow(string $utcTime): void
    {
        $now = CarbonImmutable::parse($utcTime, 'UTC');
        Carbon::setTestNow($now);
        CarbonImmutable::setTestNow($now);
    }
}
