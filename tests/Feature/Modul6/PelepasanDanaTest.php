<?php

declare(strict_types=1);

namespace Tests\Feature\Modul6;

use App\Models\User;
use App\Modules\Konfigurasi\Models\PengaturanSistem;
use App\Modules\Pembayaran\Enums\StatusInvoice;
use App\Modules\Pembayaran\Enums\TipeMutasi;
use App\Modules\Pembayaran\Models\Dompet;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Pembayaran\Models\MutasiDompet;
use App\Modules\Pembayaran\Services\DompetService;
use App\Modules\Pembayaran\Services\TagihanEscrowService;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\LogAktivitas;
use Database\Seeders\PengaturanSistemSeeder;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Assert;
use RuntimeException;
use Tests\TestCase;

/**
 * PBI-M6-04 (KE-27) — Pelepasan dana escrow ke dompet Freelancer (UC-24, NFR-15).
 *
 * Proyek Selesai disiapkan sebagai fixture karena transisi Berjalan -> Selesai milik M5-02
 * belum tersedia di ProyekService. Tagihan tetap diterbitkan dan disetor lewat service M6-03.
 * CI memakai SQLite sehingga lockForUpdate tidak diuji nyata; idempotensi diuji lewat
 * pemanggilan berulang dan constraint unik invoice_id.
 */
class PelepasanDanaTest extends TestCase
{
    use RefreshDatabase;

    private TagihanEscrowService $service;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(PengaturanSistemSeeder::class);
        $this->service = app(TagihanEscrowService::class);
    }

    private function buatFreelancerProfile(): FreelancerProfile
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);

        return FreelancerProfile::create(['user_id' => $user->id, 'total_bulan_pengalaman' => 12]);
    }

    /**
     * Proyek dengan tagihan yang sudah disetor (Dana Ditahan) lewat service M6-03,
     * lalu diberi status proyek $statusAkhir sebagai fixture konfirmasi M5-02.
     */
    private function buatProyekDanaDitahan(
        string $harga = '1500000.00',
        StatusProyek $statusAkhir = StatusProyek::SELESAI,
        ?FreelancerProfile $freelancerProfile = null
    ): Proyek {
        $klien = User::factory()->create(['role' => Role::KLIEN]);
        $klienProfile = KlienProfile::create(['user_id' => $klien->id, 'nama_organisasi' => 'Klien Uji']);

        $proyek = Proyek::create([
            'klien_profile_id' => $klienProfile->id,
            'freelancer_profile_id' => ($freelancerProfile ?? $this->buatFreelancerProfile())->id,
            'status' => StatusProyek::MENUNGGU_PENDANAAN,
            'harga_disepakati' => $harga,
        ]);

        $invoice = $this->service->terbitkanTagihan($proyek->id);
        $this->service->setor($klien, $invoice);

        if ($statusAkhir !== StatusProyek::BERJALAN) {
            $proyek->refresh()->update(['status' => $statusAkhir]);
        }

        return $proyek->refresh();
    }

    private function invoiceDari(Proyek $proyek): Invoice
    {
        return Invoice::query()->where('proyek_id', $proyek->id)->firstOrFail();
    }

    private function saldo(Proyek $proyek): ?string
    {
        return Dompet::query()->where('freelancer_profile_id', $proyek->freelancer_profile_id)->value('saldo');
    }

    private function jumlahLog(string $aksi): int
    {
        return LogAktivitas::query()->where('aksi', $aksi)->count();
    }

    private function aturPengaturan(string $kunci, string $nilai): void
    {
        PengaturanSistem::query()->where('kunci', $kunci)->update(['nilai' => $nilai]);
    }

    // ---------------------------------------------------------------------
    // Alur normal
    // ---------------------------------------------------------------------

    public function test_lepas_dana_mengkredit_nominal_bersih_dan_mengubah_tagihan_menjadi_dilepas(): void
    {
        $this->freezeSecond();
        $proyek = $this->buatProyekDanaDitahan('1500000.00');

        $hasil = $this->service->lepasDana($proyek->id);

        $this->assertFalse($hasil['sudahDiproses']);
        $invoice = $this->invoiceDari($proyek);
        $this->assertSame(StatusInvoice::DILEPAS, $invoice->status);
        $this->assertTrue($invoice->waktu_lepas->equalTo(now()));
        $this->assertSame('1425000.00', $this->saldo($proyek));

        $mutasi = $hasil['mutasi'];
        $this->assertSame(TipeMutasi::KREDIT, $mutasi->tipe);
        $this->assertSame('1425000.00', $mutasi->nominal);
        $this->assertSame('1425000.00', $mutasi->saldo_sesudah);
        $this->assertSame($invoice->id, $mutasi->invoice_id);
    }

    public function test_lepas_dana_mencatat_audit_tagihan_dan_dompet_dengan_data_lama_dan_baru(): void
    {
        $proyek = $this->buatProyekDanaDitahan();
        $klienUserId = $proyek->klienProfile->user_id;

        $this->service->lepasDana($proyek->id, $klienUserId);

        $logLepas = LogAktivitas::query()->where('aksi', 'LEPAS_DANA_ESCROW')->sole();
        $this->assertSame($klienUserId, $logLepas->user_id);
        $this->assertSame('Dana Ditahan', $logLepas->data_lama['status']);
        $this->assertSame('Dilepas', $logLepas->data_baru['status']);
        $this->assertSame('1425000.00', $logLepas->data_baru['nominal_bersih']);

        $logKredit = LogAktivitas::query()->where('aksi', 'KREDIT_DOMPET')->sole();
        $this->assertSame('0.00', $logKredit->data_lama['saldo']);
        $this->assertSame('1425000.00', $logKredit->data_baru['saldo']);
    }

    public function test_lepas_dana_tidak_mengubah_status_proyek(): void
    {
        $proyek = $this->buatProyekDanaDitahan();

        $this->service->lepasDana($proyek->id);

        $this->assertSame(StatusProyek::SELESAI, $proyek->fresh()->status);
    }

    public function test_pembulatan_biaya_freelancer_memakai_dua_desimal(): void
    {
        // 5% x 1.234.567,89 = 61.728,3945 -> 61.728,39; bersih 1.172.839,50.
        $proyek = $this->buatProyekDanaDitahan('1234567.89');

        $this->service->lepasDana($proyek->id);

        $this->assertSame('61728.39', $this->invoiceDari($proyek)->biaya_freelancer);
        $this->assertSame('1172839.50', $this->saldo($proyek));
    }

    public function test_lepas_dana_memakai_snapshot_biaya_bukan_konfigurasi_terbaru(): void
    {
        $proyek = $this->buatProyekDanaDitahan('1000000.00');
        $this->aturPengaturan('biaya_layanan_freelancer_persen', '20.00');

        $this->service->lepasDana($proyek->id);

        $this->assertSame('950000.00', $this->saldo($proyek));
    }

    public function test_dua_pelepasan_untuk_freelancer_yang_sama_menjumlahkan_saldo(): void
    {
        $freelancerProfile = $this->buatFreelancerProfile();
        $proyekA = $this->buatProyekDanaDitahan('1000000.00', freelancerProfile: $freelancerProfile);
        $proyekB = $this->buatProyekDanaDitahan('2000000.00', freelancerProfile: $freelancerProfile);

        $this->service->lepasDana($proyekA->id);
        $hasilB = $this->service->lepasDana($proyekB->id);

        $this->assertSame('2850000.00', $this->saldo($proyekA));
        $this->assertSame('2850000.00', $hasilB['mutasi']->saldo_sesudah);
        $this->assertSame(1, Dompet::query()->where('freelancer_profile_id', $freelancerProfile->id)->count());
    }

    public function test_dompet_dibuat_otomatis_bila_freelancer_belum_punya_dompet(): void
    {
        $proyek = $this->buatProyekDanaDitahan();
        $this->assertNull($this->saldo($proyek));

        $this->service->lepasDana($proyek->id);

        $this->assertSame('1425000.00', $this->saldo($proyek));
    }

    public function test_biaya_freelancer_seratus_persen_melepas_tagihan_tanpa_mutasi(): void
    {
        $this->aturPengaturan('biaya_layanan_freelancer_persen', '100.00');
        $proyek = $this->buatProyekDanaDitahan('500000.00');

        $hasil = $this->service->lepasDana($proyek->id);

        $this->assertSame(StatusInvoice::DILEPAS, $hasil['invoice']->status);
        $this->assertNull($hasil['mutasi']);
        $this->assertSame(0, MutasiDompet::query()->count());
    }

    public function test_freelancer_melihat_waktu_lepas_pada_rincian_tagihan(): void
    {
        $proyek = $this->buatProyekDanaDitahan();
        $this->service->lepasDana($proyek->id);
        $invoice = $this->invoiceDari($proyek);

        $this->actingAs($proyek->freelancerProfile->user)
            ->get(route('tagihan.show', $invoice))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('tagihan/show')
                ->where('tagihan.status', 'Dilepas')
                ->where('tagihan.waktu_lepas', $invoice->waktu_lepas->toISOString()));
    }

    // ---------------------------------------------------------------------
    // Idempotensi
    // ---------------------------------------------------------------------

    public function test_lepas_dana_berulang_tidak_mengkredit_dua_kali(): void
    {
        $proyek = $this->buatProyekDanaDitahan();

        $pertama = $this->service->lepasDana($proyek->id);
        $kedua = $this->service->lepasDana($proyek->id);

        $this->assertTrue($kedua['sudahDiproses']);
        $this->assertSame($pertama['mutasi']->id, $kedua['mutasi']->id);
        $this->assertSame(1, MutasiDompet::query()->count());
        $this->assertSame('1425000.00', $this->saldo($proyek));
        $this->assertSame(1, $this->jumlahLog('LEPAS_DANA_ESCROW'));
    }

    public function test_database_menolak_mutasi_ganda_untuk_tagihan_yang_sama(): void
    {
        $proyek = $this->buatProyekDanaDitahan();
        $hasil = $this->service->lepasDana($proyek->id);

        $this->expectException(QueryException::class);

        MutasiDompet::factory()->create([
            'dompet_id' => $hasil['mutasi']->dompet_id,
            'invoice_id' => $hasil['invoice']->id,
        ]);
    }

    // ---------------------------------------------------------------------
    // Alur gagal
    // ---------------------------------------------------------------------

    public function test_tolak_pelepasan_bila_proyek_masih_berjalan(): void
    {
        $proyek = $this->buatProyekDanaDitahan(statusAkhir: StatusProyek::BERJALAN);

        try {
            $this->service->lepasDana($proyek->id);
            $this->fail('Pelepasan seharusnya ditolak.');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('proyek', $e->errors());
        }

        $this->assertSame(StatusInvoice::DANA_DITAHAN, $this->invoiceDari($proyek)->status);
        $this->assertSame(0, MutasiDompet::query()->count());
    }

    public function test_tolak_pelepasan_tagihan_belum_dibayar(): void
    {
        $klien = User::factory()->create(['role' => Role::KLIEN]);
        $proyek = Proyek::create([
            'klien_profile_id' => KlienProfile::create(['user_id' => $klien->id, 'nama_organisasi' => 'K'])->id,
            'freelancer_profile_id' => $this->buatFreelancerProfile()->id,
            'status' => StatusProyek::MENUNGGU_PENDANAAN,
            'harga_disepakati' => '1000000.00',
        ]);
        $this->service->terbitkanTagihan($proyek->id);

        $this->expectException(ValidationException::class);
        $this->expectExceptionMessage('Dana tagihan berstatus Belum Dibayar tidak dapat dilepas.');

        $this->service->lepasDana($proyek->id);
    }

    public function test_tolak_pelepasan_tagihan_yang_sudah_dikembalikan(): void
    {
        $proyek = $this->buatProyekDanaDitahan(statusAkhir: StatusProyek::DIHENTIKAN);
        $this->invoiceDari($proyek)->update(['status' => StatusInvoice::DIKEMBALIKAN]);

        $this->expectException(ValidationException::class);
        $this->expectExceptionMessage('Dana tagihan berstatus Dikembalikan tidak dapat dilepas.');

        $this->service->lepasDana($proyek->id);
    }

    public function test_tolak_pelepasan_proyek_tanpa_tagihan(): void
    {
        $proyek = Proyek::create([
            'klien_profile_id' => KlienProfile::create([
                'user_id' => User::factory()->create(['role' => Role::KLIEN])->id,
                'nama_organisasi' => 'K',
            ])->id,
            'freelancer_profile_id' => $this->buatFreelancerProfile()->id,
            'status' => StatusProyek::SELESAI,
            'harga_disepakati' => '1000000.00',
        ]);

        $this->expectException(ValidationException::class);
        $this->expectExceptionMessage('Proyek ini belum memiliki tagihan escrow.');

        $this->service->lepasDana($proyek->id);
    }

    public function test_tolak_pelepasan_proyek_tidak_ditemukan(): void
    {
        $this->expectException(ValidationException::class);
        $this->expectExceptionMessage('Proyek untuk pelepasan dana tidak ditemukan.');

        $this->service->lepasDana(999999);
    }

    // ---------------------------------------------------------------------
    // Rollback (UC-24: gagal -> dana tetap Dana Ditahan)
    // ---------------------------------------------------------------------

    public function test_rollback_penuh_bila_kredit_dompet_gagal(): void
    {
        $proyek = $this->buatProyekDanaDitahan();
        $this->mock(DompetService::class)
            ->shouldReceive('kredit')
            ->andThrow(new RuntimeException('Simulasi kegagalan kredit'));

        try {
            app(TagihanEscrowService::class)->lepasDana($proyek->id);
            $this->fail('Kegagalan kredit seharusnya diteruskan.');
        } catch (RuntimeException $e) {
            $this->assertSame('Simulasi kegagalan kredit', $e->getMessage());
        }

        $invoice = $this->invoiceDari($proyek);
        $this->assertSame(StatusInvoice::DANA_DITAHAN, $invoice->status);
        $this->assertNull($invoice->waktu_lepas);
        $this->assertSame(0, $this->jumlahLog('LEPAS_DANA_ESCROW'));
    }

    public function test_rollback_bila_transaksi_pemanggil_gagal_setelah_pelepasan(): void
    {
        $proyek = $this->buatProyekDanaDitahan();

        try {
            DB::transaction(function () use ($proyek): void {
                $this->service->lepasDana($proyek->id);

                throw new RuntimeException('Langkah M5-02 berikutnya gagal');
            });
        } catch (RuntimeException) {
            // Diharapkan: transaksi luar membatalkan seluruh pelepasan.
        }

        $this->assertSame(StatusInvoice::DANA_DITAHAN, $this->invoiceDari($proyek)->status);
        $this->assertNull($this->saldo($proyek));
        $this->assertSame(0, MutasiDompet::query()->count());
        $this->assertSame(0, $this->jumlahLog('KREDIT_DOMPET'));
    }
}
