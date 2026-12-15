<?php

declare(strict_types=1);

namespace Tests\Feature\Modul6;

use App\Models\User;
use App\Modules\Kendala\Enums\KategoriKendala;
use App\Modules\Kendala\Enums\KeputusanKendala;
use App\Modules\Kendala\Models\LaporanKendala;
use App\Modules\Kendala\Services\LaporanKendalaService;
use App\Modules\Pembayaran\Enums\StatusInvoice;
use App\Modules\Pembayaran\Models\Dompet;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Pembayaran\Models\MutasiDompet;
use App\Modules\Pembayaran\Services\TagihanEscrowService;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Enums\StatusTask;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\LogAktivitas;
use Closure;
use Database\Seeders\PengaturanSistemSeeder;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Concurrency;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

/**
 * Revisi PBI-M6-05 (KE-28), review PM Galih 15 Desember 2026 — uji konkurensi nyata di PostgreSQL.
 *
 * Dua Admin memutuskan laporan yang sama dari proses PHP terpisah (Concurrency driver process,
 * masing-masing dengan koneksi PostgreSQL sendiri). Proses penahan mengunci baris proyek lebih
 * dulu agar kedua keputusan pasti antre lalu berebut saat lock dilepas.
 *
 * Tes ini sengaja TANPA RefreshDatabase (proses lain tidak dapat melihat data di dalam transaksi
 * tes), sehingga menjalankan migrate:fresh. Karena itu tes hanya jalan bila SEMUA syarat terpenuhi:
 * RUN_PG_KONKURENSI=1, driver pgsql, dan nama database berakhiran _uji atau _test. Selain itu
 * tes di-skip sebelum perintah database apa pun.
 *
 * RUN_PG_KONKURENSI=1 DB_CONNECTION=pgsql DB_DATABASE=jobmate_ke23_uji php artisan test --filter=KonkurensiKeputusanKendalaTest
 */
class KonkurensiKeputusanKendalaTest extends TestCase
{
    private const TANGGAPAN = 'Keputusan uji konkurensi PostgreSQL.';

    /** Detik proses penahan memegang lock proyek. */
    private const TAHAN_LOCK_DETIK = 2;

    /** Detik tunggu Admin sebelum memutuskan (lebih kecil dari TAHAN_LOCK_DETIK). */
    private const TUNDA_ADMIN_DETIK = 1;

    private bool $dbUjiSiap = false;

    /** @var array{proyek: Proyek, invoice: Invoice, laporan: LaporanKendala, admin_a: User, admin_b: User} */
    private array $kasus;

    protected function setUp(): void
    {
        parent::setUp();

        $koneksi = (string) config('database.default');
        $driver = (string) config("database.connections.{$koneksi}.driver");
        $database = (string) config("database.connections.{$koneksi}.database");

        if ((string) env('RUN_PG_KONKURENSI') !== '1') {
            $this->markTestSkipped('Uji konkurensi PostgreSQL di-skip: set RUN_PG_KONKURENSI=1 untuk menjalankannya (tes ini menjalankan migrate:fresh).');
        }

        if ($driver !== 'pgsql') {
            $this->markTestSkipped("Uji konkurensi PostgreSQL di-skip: driver koneksi '{$koneksi}' adalah '{$driver}', bukan pgsql.");
        }

        if (preg_match('/_(uji|test)$/', $database) !== 1) {
            $this->markTestSkipped("Uji konkurensi PostgreSQL di-skip: menolak migrate:fresh pada database bukan uji '{$database}' (nama harus berakhiran _uji atau _test).");
        }

        $this->dbUjiSiap = true;
        $this->artisan('migrate:fresh');
        $this->seed(PengaturanSistemSeeder::class);
        $this->kasus = $this->kasusDiproses();
    }

    protected function tearDown(): void
    {
        // Data ter-commit dibersihkan agar tes RefreshDatabase berikutnya mulai dari DB kosong.
        if ($this->dbUjiSiap) {
            $this->artisan('migrate:fresh');
        }

        parent::tearDown();
    }

    /**
     * Proyek Berjalan, tagihan Dana Ditahan, milestone 300.000 Done + 700.000 To Do,
     * laporan Diproses. Semua data ter-commit (tanpa transaksi tes).
     *
     * @return array{proyek: Proyek, invoice: Invoice, laporan: LaporanKendala, admin_a: User, admin_b: User}
     */
    private function kasusDiproses(): array
    {
        $tagihan = app(TagihanEscrowService::class);
        $layanan = app(LaporanKendalaService::class);

        $adminA = User::factory()->create(['role' => Role::ADMIN, 'name' => 'Admin A']);
        $adminB = User::factory()->create(['role' => Role::ADMIN, 'name' => 'Admin B']);
        $klien = User::factory()->create(['role' => Role::KLIEN]);
        $klienProfile = KlienProfile::create(['user_id' => $klien->id, 'nama_organisasi' => 'PT Konkurensi']);
        $freelancer = User::factory()->create(['role' => Role::FREELANCER]);
        $freelancerProfile = FreelancerProfile::create(['user_id' => $freelancer->id, 'total_bulan_pengalaman' => 6]);

        $proyek = Proyek::create([
            'klien_profile_id' => $klienProfile->id,
            'freelancer_profile_id' => $freelancerProfile->id,
            'status' => StatusProyek::MENUNGGU_PENDANAAN,
            'harga_disepakati' => '1000000.00',
        ]);

        $invoice = $tagihan->terbitkanTagihan($proyek->id, $klien->id);
        $tagihan->setor($klien, $invoice);

        foreach ([['300000.00', StatusTask::DONE], ['700000.00', StatusTask::TODO]] as $indeks => [$bobot, $status]) {
            $proyek->milestones()->create([
                'judul' => 'Milestone '.($indeks + 1),
                'bobot_nominal' => $bobot,
                'deadline' => now()->addWeek(),
                'status' => $status,
            ]);
        }

        $laporan = $layanan->buat($klien, $proyek->id, KategoriKendala::KOMUNIKASI, 'Klien tidak dapat dihubungi selama dua minggu.');
        $layanan->proses($adminA, $laporan);

        return [
            'proyek' => $proyek->refresh(),
            'invoice' => $invoice->refresh(),
            'laporan' => $laporan->refresh(),
            'admin_a' => $adminA,
            'admin_b' => $adminB,
        ];
    }

    /**
     * Menjalankan penahan lock dan dua keputusan Admin di proses terpisah secara bersamaan.
     * Hanya ValidationException yang dikembalikan sebagai hasil; exception lain (mis. deadlock
     * 40P01) membuat Concurrency::run melempar sehingga tes gagal.
     *
     * @return array{lepas: float, admin_a: array{hasil: string, pesan: string, mulai: float, selesai: float}, admin_b: array{hasil: string, pesan: string, mulai: float, selesai: float}}
     */
    private function putuskanBersamaan(KeputusanKendala $keputusanA, KeputusanKendala $keputusanB): array
    {
        $proyekId = $this->kasus['proyek']->id;
        $laporanId = $this->kasus['laporan']->id;
        $tahan = self::TAHAN_LOCK_DETIK;

        return Concurrency::run([
            'lepas' => static function () use ($proyekId, $tahan): float {
                return DB::transaction(function () use ($proyekId, $tahan): float {
                    Proyek::query()->whereKey($proyekId)->lockForUpdate()->firstOrFail();
                    usleep($tahan * 1_000_000);

                    return microtime(true);
                });
            },
            'admin_a' => self::tugasPutuskan($this->kasus['admin_a']->id, $laporanId, $keputusanA->value),
            'admin_b' => self::tugasPutuskan($this->kasus['admin_b']->id, $laporanId, $keputusanB->value),
        ]);
    }

    /**
     * Closure keputusan satu Admin untuk proses terpisah. Dibuat di method sendiri agar
     * SerializableClosure tidak tertukar dengan closure lain pada baris yang sama.
     */
    private static function tugasPutuskan(int $adminId, int $laporanId, string $keputusan): Closure
    {
        $tunda = self::TUNDA_ADMIN_DETIK;
        $tanggapan = self::TANGGAPAN;

        return static function () use ($adminId, $laporanId, $keputusan, $tunda, $tanggapan): array {
            usleep($tunda * 1_000_000);
            $mulai = microtime(true);

            try {
                app(LaporanKendalaService::class)->putuskan(
                    User::query()->findOrFail($adminId),
                    LaporanKendala::query()->findOrFail($laporanId),
                    KeputusanKendala::from($keputusan),
                    $tanggapan
                );

                return ['hasil' => 'berhasil', 'pesan' => '', 'mulai' => $mulai, 'selesai' => microtime(true)];
            } catch (ValidationException $e) {
                return ['hasil' => 'ditolak', 'pesan' => implode(' ', Arr::flatten($e->errors())), 'mulai' => $mulai, 'selesai' => microtime(true)];
            }
        };
    }

    /**
     * @param  array{lepas: float, admin_a: array{hasil: string, pesan: string, mulai: float, selesai: float}, admin_b: array{hasil: string, pesan: string, mulai: float, selesai: float}}  $hasil
     * @return array{0: string, 1: string} kunci Admin pemenang dan yang kalah
     */
    private function assertTepatSatuMenang(array $hasil): array
    {
        // Bukti tumpang tindih: kedua Admin mulai saat lock masih dipegang, dan selesai setelah lock dilepas.
        foreach (['admin_a', 'admin_b'] as $admin) {
            $this->assertLessThan($hasil['lepas'], $hasil[$admin]['mulai'], "{$admin} harus mulai sebelum lock proyek dilepas.");
            $this->assertGreaterThanOrEqual($hasil['lepas'], $hasil[$admin]['selesai'], "{$admin} harus menunggu lock proyek.");
        }

        $hasilAdmin = [$hasil['admin_a']['hasil'], $hasil['admin_b']['hasil']];
        sort($hasilAdmin);
        $this->assertSame(['berhasil', 'ditolak'], $hasilAdmin, 'Tepat satu keputusan berhasil dan satu ditolak.');

        [$menang, $kalah] = $hasil['admin_a']['hasil'] === 'berhasil' ? ['admin_a', 'admin_b'] : ['admin_b', 'admin_a'];
        $this->assertStringContainsString('sudah diputuskan', $hasil[$kalah]['pesan']);

        $this->assertSame(1, LogAktivitas::query()->where('aksi', 'PUTUSKAN_LAPORAN_KENDALA')->count());
        $this->assertSame(StatusProyek::DIHENTIKAN, $this->kasus['proyek']->refresh()->status);
        $this->assertSame($this->kasus[$menang]->id, LogAktivitas::query()->where('aksi', 'PUTUSKAN_LAPORAN_KENDALA')->sole()->user_id);

        return [$menang, $kalah];
    }

    private function assertDibagiSekali(): void
    {
        $laporan = $this->kasus['laporan']->refresh();
        $this->assertSame(KeputusanKendala::BAGI_DANA, $laporan->keputusan);
        $this->assertSame('15000.00', $laporan->bagi_biaya_klien);
        $this->assertSame('735000.00', $laporan->bagi_porsi_klien);
        $this->assertSame(StatusInvoice::DIBAGI, $this->kasus['invoice']->refresh()->status);
        $this->assertSame(1, MutasiDompet::query()->count());
        $this->assertSame('285000.00', Dompet::query()->sole()->saldo);
        $this->assertSame(1, LogAktivitas::query()->where('aksi', 'BAGI_DANA_ESCROW')->count());
    }

    public function test_dua_admin_bagi_dana_bersamaan_hanya_satu_yang_diproses(): void
    {
        $hasil = $this->putuskanBersamaan(KeputusanKendala::BAGI_DANA, KeputusanKendala::BAGI_DANA);

        $this->assertTepatSatuMenang($hasil);
        $this->assertDibagiSekali();
    }

    public function test_bagi_dana_dan_kembalikan_dana_bersamaan_hanya_satu_yang_diproses(): void
    {
        $hasil = $this->putuskanBersamaan(KeputusanKendala::BAGI_DANA, KeputusanKendala::KEMBALIKAN_DANA);

        [$menang] = $this->assertTepatSatuMenang($hasil);

        if ($menang === 'admin_a') {
            $this->assertDibagiSekali();
            $this->assertSame(0, LogAktivitas::query()->where('aksi', 'KEMBALIKAN_DANA_ESCROW')->count());

            return;
        }

        $this->assertSame(KeputusanKendala::KEMBALIKAN_DANA, $this->kasus['laporan']->refresh()->keputusan);
        $this->assertNull($this->kasus['laporan']->bagi_biaya_klien);
        $this->assertSame(StatusInvoice::DIKEMBALIKAN, $this->kasus['invoice']->refresh()->status);
        $this->assertSame(0, MutasiDompet::query()->count());
        $this->assertSame(1, LogAktivitas::query()->where('aksi', 'KEMBALIKAN_DANA_ESCROW')->count());
        $this->assertSame(0, LogAktivitas::query()->where('aksi', 'BAGI_DANA_ESCROW')->count());
    }
}
