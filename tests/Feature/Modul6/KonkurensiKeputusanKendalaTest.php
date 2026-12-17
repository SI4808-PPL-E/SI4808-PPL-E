<?php

declare(strict_types=1);

namespace Tests\Feature\Modul6;

use App\Models\User;
use App\Modules\Kendala\Enums\KategoriKendala;
use App\Modules\Kendala\Enums\KeputusanKendala;
use App\Modules\Kendala\Enums\StatusLaporanKendala;
use App\Modules\Kendala\Models\LaporanKendala;
use App\Modules\Kendala\Services\LaporanKendalaService;
use App\Modules\Pembayaran\Enums\StatusInvoice;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Pembayaran\Models\MutasiDompet;
use App\Modules\Pembayaran\Services\TagihanEscrowService;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Enums\StatusTask;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Services\PenyelesaianProyekService;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\LogAktivitas;
use Closure;
use Database\Seeders\PengaturanSistemSeeder;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Concurrency;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Tests\PostgresConcurrencyTarget;
use Tests\TestCase;

/**
 * Revisi PBI-M6-05 (KE-28), review PM Galih 15 Desember 2026 — uji konkurensi nyata di PostgreSQL.
 *
 * Proses PHP terpisah memakai koneksi PostgreSQL sendiri. Proses ketiga menahan
 * lock proyek agar keputusan Admin dan konfirmasi Klien dapat diuji saat berbarengan.
 *
 * Gunakan database kosong yang terisolasi. Setiap skenario memakai fixture terpisah
 * tanpa transaksi induk agar proses lain bisa membacanya.
 */
class KonkurensiKeputusanKendalaTest extends TestCase
{
    private const TANGGAPAN = 'Keputusan uji konkurensi PostgreSQL.';

    /** Detik proses penahan memegang lock proyek. */
    private const TAHAN_LOCK_DETIK = 2;

    /** Detik tunggu Admin sebelum memutuskan (lebih kecil dari TAHAN_LOCK_DETIK). */
    private const TUNDA_ADMIN_DETIK = 1;

    /** @var array{string, string, string}|null */
    private static ?array $target = null;

    /** @var array{proyek: Proyek, invoice: Invoice, laporan: LaporanKendala, admin_a: User, admin_b: User} */
    private array $kasus;

    protected function setUp(): void
    {
        parent::setUp();

        if ((string) env('RUN_PG_KONKURENSI') !== '1') {
            $this->markTestSkipped('Uji konkurensi PostgreSQL memerlukan RUN_PG_KONKURENSI=1 dan database kosong yang terisolasi.');
        }

        $this->assertTrue(app()->environment('testing'), 'Uji konkurensi harus memakai APP_ENV=testing.');
        $connection = DB::connection();
        $target = PostgresConcurrencyTarget::verify($connection, (string) env('PG_KONKURENSI_DATABASE'));

        if (self::$target === null) {
            $this->assertSame([], $connection->getSchemaBuilder()->getTables('public'), 'Database uji konkurensi harus kosong saat mulai.');
            $this->artisan('migrate', ['--database' => $connection->getName()])->assertSuccessful();
            $this->seed(PengaturanSistemSeeder::class);
            self::$target = $target;
        }

        $this->assertSame(self::$target, $target, 'Target PostgreSQL berubah di tengah rangkaian uji.');
        $this->kasus = $this->kasusDiproses();
    }

    private function logKasus(string $aksi, Model $entitas): Builder
    {
        return LogAktivitas::query()->where('aksi', $aksi)
            ->where('entitas_tipe', $entitas->getMorphClass())
            ->where('entitas_id', $entitas->getKey());
    }

    private function mutasiKasus(): Builder
    {
        return MutasiDompet::query()->where('invoice_id', $this->kasus['invoice']->id);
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
        $laporanId = $this->kasus['laporan']->id;

        return Concurrency::run([
            'lepas' => self::tugasTahanProyek($this->kasus['proyek']->id),
            'admin_a' => self::tugasPutuskan($this->kasus['admin_a']->id, $laporanId, $keputusanA->value),
            'admin_b' => self::tugasPutuskan($this->kasus['admin_b']->id, $laporanId, $keputusanB->value),
        ]);
    }

    private static function tugasTahanProyek(int $proyekId): Closure
    {
        $tahan = self::TAHAN_LOCK_DETIK;

        return static function () use ($proyekId, $tahan): float {
            return DB::transaction(function () use ($proyekId, $tahan): float {
                Proyek::query()->whereKey($proyekId)->lockForUpdate()->firstOrFail();
                usleep($tahan * 1_000_000);

                return microtime(true);
            });
        };
    }

    /**
     * Closure keputusan satu Admin untuk proses terpisah. Dibuat di method sendiri agar
     * SerializableClosure tidak tertukar dengan closure lain pada baris yang sama.
     */
    private static function tugasPutuskan(int $adminId, int $laporanId, string $keputusan, ?string $penanda = null): Closure
    {
        $tunda = self::TUNDA_ADMIN_DETIK;
        $tanggapan = self::TANGGAPAN;

        return static function () use ($adminId, $laporanId, $keputusan, $tunda, $tanggapan, $penanda): array {
            if ($penanda === null) {
                usleep($tunda * 1_000_000);
            } else {
                self::tungguPenahan($penanda, 'admin');
            }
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

    public static function keputusanPenghentian(): array
    {
        return [
            'bagi dana' => [KeputusanKendala::BAGI_DANA, StatusInvoice::DIBAGI, 1],
            'refund' => [KeputusanKendala::KEMBALIKAN_DANA, StatusInvoice::DIKEMBALIKAN, 0],
        ];
    }

    #[DataProvider('keputusanPenghentian')]
    public function test_konfirmasi_akhir_bersamaan_dengan_keputusan_admin(
        KeputusanKendala $keputusan,
        StatusInvoice $statusInvoice,
        int $jumlahMutasi,
    ): void {
        $proyek = $this->kasus['proyek'];
        $laporan = $this->kasus['laporan'];
        $invoice = $this->kasus['invoice'];
        $proyek->milestones()->update(['status' => StatusTask::DONE->value]);

        // Keep part of the contract unallocated so that a partial payout remains valid.
        $proyek->milestones()->where('bobot_nominal', '700000.00')->update(['bobot_nominal' => '200000.00']);
        foreach ($proyek->milestones()->get() as $milestone) {
            $milestone->submissions()->create(['tautan' => 'https://example.test/hasil']);
        }

        $penanda = 'jobmate-race-'.$proyek->id;
        $hasil = Concurrency::run([
            'antrean' => self::tugasTahanSampaiKeduanyaMenunggu($proyek->id, $penanda),
            'admin' => self::tugasPutuskan($this->kasus['admin_a']->id, $laporan->id, $keputusan->value, $penanda),
            'klien' => self::tugasKonfirmasi($proyek->id, $penanda),
        ]);

        $this->assertSame(2, $hasil['antrean']);
        $this->assertSame('berhasil', $hasil['admin']['hasil']);
        $this->assertContains($hasil['klien'], [
            'Selesaikan laporan kendala aktif melalui keputusan Admin sebelum mengonfirmasi proyek.',
            'Proyek hanya dapat diselesaikan saat berstatus Berjalan.',
        ]);
        $this->assertSame(StatusLaporanKendala::SELESAI, $laporan->refresh()->status);
        $this->assertSame($keputusan, $laporan->keputusan);
        $this->assertSame(StatusProyek::DIHENTIKAN, $proyek->refresh()->status);
        $this->assertNull($proyek->tgl_selesai);
        $this->assertSame($statusInvoice, $invoice->refresh()->status);
        $this->assertSame($jumlahMutasi, $this->mutasiKasus()->count());
        if ($jumlahMutasi === 1) {
            $this->assertSame('475000.00', $this->mutasiKasus()->sole()->dompet->saldo);
        }
        $this->assertSame(1, $this->logKasus('PUTUSKAN_LAPORAN_KENDALA', $laporan)->count());
        $this->assertSame(0, $this->logKasus('KONFIRMASI_PENYELESAIAN_PROYEK', $proyek)->count());
        $this->assertSame(0, $this->logKasus('LEPAS_DANA_ESCROW', $invoice)->count());
    }

    private static function tugasKonfirmasi(int $proyekId, string $penanda): Closure
    {
        return static function () use ($proyekId, $penanda): string {
            self::tungguPenahan($penanda, 'klien');
            $proyek = Proyek::query()->findOrFail($proyekId);

            try {
                app(PenyelesaianProyekService::class)->konfirmasiSelesai($proyek->klienProfile->user, $proyek);

                return 'berhasil';
            } catch (ValidationException $e) {
                return $e->errors()['proyek'][0] ?? throw $e;
            }
        };
    }

    private static function tugasTahanSampaiKeduanyaMenunggu(int $proyekId, string $penanda): Closure
    {
        return static function () use ($proyekId, $penanda): int {
            return DB::transaction(function () use ($proyekId, $penanda): int {
                Proyek::query()->whereKey($proyekId)->lockForUpdate()->firstOrFail();
                DB::selectOne("select set_config('application_name', ?, true)", [$penanda.'-penahan']);

                $batas = microtime(true) + 15;
                do {
                    DB::statement('select pg_stat_clear_snapshot()');
                    $antrean = DB::selectOne(
                        'select count(*) as jumlah from pg_stat_activity where datname = current_database()
                         and application_name in (?, ?) and cardinality(pg_blocking_pids(pid)) > 0',
                        [$penanda.'-admin', $penanda.'-klien'],
                    );
                    if ((int) $antrean->jumlah === 2) {
                        return 2;
                    }
                    usleep(50_000);
                } while (microtime(true) < $batas);

                throw new RuntimeException('Kedua proses tidak terpantau menunggu lock PostgreSQL.');
            });
        };
    }

    private static function tungguPenahan(string $penanda, string $peran): void
    {
        DB::selectOne("select set_config('application_name', ?, false)", [$penanda.'-'.$peran]);
        $batas = microtime(true) + 15;
        do {
            if (DB::selectOne(
                'select 1 from pg_stat_activity where datname = current_database() and application_name = ?',
                [$penanda.'-penahan'],
            )) {
                return;
            }
            usleep(50_000);
        } while (microtime(true) < $batas);

        throw new RuntimeException('Proses penahan lock PostgreSQL tidak siap.');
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

        $logKeputusan = $this->logKasus('PUTUSKAN_LAPORAN_KENDALA', $this->kasus['laporan']);
        $this->assertSame(1, $logKeputusan->count());
        $this->assertSame(StatusProyek::DIHENTIKAN, $this->kasus['proyek']->refresh()->status);
        $this->assertSame($this->kasus[$menang]->id, $logKeputusan->sole()->user_id);

        return [$menang, $kalah];
    }

    private function assertDibagiSekali(): void
    {
        $laporan = $this->kasus['laporan']->refresh();
        $this->assertSame(KeputusanKendala::BAGI_DANA, $laporan->keputusan);
        $this->assertSame('15000.00', $laporan->bagi_biaya_klien);
        $this->assertSame('735000.00', $laporan->bagi_porsi_klien);
        $this->assertSame(StatusInvoice::DIBAGI, $this->kasus['invoice']->refresh()->status);
        $this->assertSame('285000.00', $this->mutasiKasus()->sole()->dompet->saldo);
        $this->assertSame(1, $this->logKasus('BAGI_DANA_ESCROW', $this->kasus['invoice'])->count());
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
            $this->assertSame(0, $this->logKasus('KEMBALIKAN_DANA_ESCROW', $this->kasus['invoice'])->count());

            return;
        }

        $this->assertSame(KeputusanKendala::KEMBALIKAN_DANA, $this->kasus['laporan']->refresh()->keputusan);
        $this->assertNull($this->kasus['laporan']->bagi_biaya_klien);
        $this->assertSame(StatusInvoice::DIKEMBALIKAN, $this->kasus['invoice']->refresh()->status);
        $this->assertSame(0, $this->mutasiKasus()->count());
        $this->assertSame(1, $this->logKasus('KEMBALIKAN_DANA_ESCROW', $this->kasus['invoice'])->count());
        $this->assertSame(0, $this->logKasus('BAGI_DANA_ESCROW', $this->kasus['invoice'])->count());
    }
}
