<?php

declare(strict_types=1);

namespace Tests\Feature\Modul6;

use App\Models\User;
use App\Modules\Konfigurasi\Models\PengaturanSistem;
use App\Modules\Pembayaran\Enums\StatusInvoice;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Pembayaran\Services\TagihanEscrowService;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\LogAktivitas;
use Database\Seeders\PengaturanSistemSeeder;
use Illuminate\Console\Scheduling\Event;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Assert;
use RuntimeException;
use Tests\TestCase;

/**
 * PBI-M6-03 (KE-23) — Tagihan dan setoran dana escrow (UC-28, UC-29, NFR-15).
 *
 * Catatan: CI memakai SQLite sehingga lockForUpdate tidak benar-benar diuji di sini;
 * idempotensi diuji lewat request berulang. Uji konkurensi nyata perlu PostgreSQL.
 */
class TagihanEscrowTest extends TestCase
{
    use RefreshDatabase;

    private TagihanEscrowService $service;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(PengaturanSistemSeeder::class);
        $this->service = app(TagihanEscrowService::class);
    }

    private function buatProyek(
        string $harga = '1500000.00',
        StatusProyek $status = StatusProyek::MENUNGGU_PENDANAAN
    ): Proyek {
        $klien = User::factory()->create(['role' => Role::KLIEN]);
        $freelancer = User::factory()->create(['role' => Role::FREELANCER]);

        $klienProfile = KlienProfile::create([
            'user_id' => $klien->id,
            'nama_organisasi' => 'Klien Uji',
        ]);
        $freelancerProfile = FreelancerProfile::create([
            'user_id' => $freelancer->id,
            'bio' => 'Freelancer Uji',
            'total_bulan_pengalaman' => 12,
        ]);

        return Proyek::create([
            'klien_profile_id' => $klienProfile->id,
            'freelancer_profile_id' => $freelancerProfile->id,
            'status' => $status,
            'harga_disepakati' => $harga,
        ]);
    }

    private function terbitkan(?Proyek $proyek = null): Invoice
    {
        $proyek ??= $this->buatProyek();

        return $this->service->terbitkanTagihan($proyek->id);
    }

    private function klienDari(Invoice $invoice): User
    {
        return $invoice->proyek->klienProfile->user;
    }

    private function freelancerDari(Invoice $invoice): User
    {
        return $invoice->proyek->freelancerProfile->user;
    }

    private function klienLain(): User
    {
        $user = User::factory()->create(['role' => Role::KLIEN]);
        KlienProfile::create(['user_id' => $user->id, 'nama_organisasi' => 'Klien Lain']);

        return $user;
    }

    private function aturPengaturan(string $kunci, string $nilai): void
    {
        PengaturanSistem::query()->where('kunci', $kunci)->update(['nilai' => $nilai]);
    }

    private function jumlahLog(string $aksi): int
    {
        return LogAktivitas::query()->where('aksi', $aksi)->count();
    }

    // ---------------------------------------------------------------------
    // Penerbitan tagihan (service untuk M4-04)
    // ---------------------------------------------------------------------

    public function test_terbitkan_tagihan_menghitung_biaya_dari_konfigurasi(): void
    {
        $this->freezeTime();
        $proyek = $this->buatProyek('1500000.00');

        $invoice = $this->service->terbitkanTagihan($proyek->id, $proyek->freelancerProfile->user_id);

        $this->assertSame('1500000.00', $invoice->nominal_proyek);
        $this->assertSame('5.00', $invoice->persen_biaya_klien);
        $this->assertSame('75000.00', $invoice->biaya_klien);
        $this->assertSame('5.00', $invoice->persen_biaya_freelancer);
        $this->assertSame('75000.00', $invoice->biaya_freelancer);
        $this->assertSame('1575000.00', $invoice->total);
        $this->assertSame(StatusInvoice::BELUM_DIBAYAR, $invoice->status);
        $this->assertSame(now()->addDays(2)->toDateTimeString(), $invoice->jatuh_tempo->toDateTimeString());
        $this->assertDatabaseHas('log_aktivitas', [
            'aksi' => 'TERBITKAN_TAGIHAN',
            'entitas_id' => $invoice->id,
            'user_id' => $proyek->freelancerProfile->user_id,
        ]);
    }

    public function test_perubahan_konfigurasi_dipakai_tanpa_hardcode_dan_snapshot_tidak_berubah(): void
    {
        $this->freezeTime();
        $this->aturPengaturan('biaya_layanan_klien_persen', '10.00');
        $this->aturPengaturan('biaya_layanan_freelancer_persen', '7.50');
        $this->aturPengaturan('batas_setoran_escrow_hari', '3');

        $invoice = $this->terbitkan($this->buatProyek('2000000.00'));

        $this->assertSame('10.00', $invoice->persen_biaya_klien);
        $this->assertSame('200000.00', $invoice->biaya_klien);
        $this->assertSame('150000.00', $invoice->biaya_freelancer);
        $this->assertSame('2200000.00', $invoice->total);
        $this->assertSame(now()->addDays(3)->toDateTimeString(), $invoice->jatuh_tempo->toDateTimeString());

        // Konfigurasi berubah lagi setelah terbit: rincian tagihan tetap memakai snapshot.
        $this->aturPengaturan('biaya_layanan_klien_persen', '1.00');
        $this->assertSame('10.00', $invoice->fresh()->persen_biaya_klien);
        $this->assertSame('2200000.00', $invoice->fresh()->total);
    }

    public function test_biaya_dibulatkan_dua_desimal_tanpa_float(): void
    {
        $invoice = $this->terbitkan($this->buatProyek('333333.33'));

        // 333333.33 x 5% = 16666.6665 -> 16666.67
        $this->assertSame('16666.67', $invoice->biaya_klien);
        $this->assertSame('350000.00', $invoice->total);
    }

    public function test_terbitkan_ulang_idempoten_dan_kontrak_m4_mengembalikan_id(): void
    {
        $proyek = $this->buatProyek();

        $pertama = $this->service->terbitkanTagihan($proyek->id);
        $idKontrakM4 = $this->service->terbitkanUntukProyek($proyek->id, $proyek->freelancerProfile->user_id);

        $this->assertSame($pertama->id, $idKontrakM4);
        $this->assertDatabaseCount('invoice', 1);
        $this->assertSame(1, $this->jumlahLog('TERBITKAN_TAGIHAN'));
    }

    public function test_terbitkan_ditolak_bila_proyek_bukan_menunggu_pendanaan(): void
    {
        $proyek = $this->buatProyek(status: StatusProyek::BERJALAN);

        $this->expectException(ValidationException::class);

        try {
            $this->service->terbitkanTagihan($proyek->id);
        } finally {
            $this->assertDatabaseCount('invoice', 0);
        }
    }

    public function test_terbitkan_gagal_eksplisit_bila_konfigurasi_hilang(): void
    {
        PengaturanSistem::query()->where('kunci', 'batas_setoran_escrow_hari')->delete();
        $proyek = $this->buatProyek();

        $this->expectException(ValidationException::class);

        try {
            $this->service->terbitkanTagihan($proyek->id);
        } finally {
            $this->assertDatabaseCount('invoice', 0);
        }
    }

    public function test_terbitkan_ikut_rollback_bila_transaksi_pemanggil_gagal(): void
    {
        $proyek = $this->buatProyek();

        try {
            DB::transaction(function () use ($proyek): void {
                $this->service->terbitkanTagihan($proyek->id);
                throw new RuntimeException('Kegagalan di sisi pemanggil (mis. konfirmasi lamaran).');
            });
        } catch (RuntimeException) {
            // diharapkan
        }

        $this->assertDatabaseCount('invoice', 0);
        $this->assertSame(0, $this->jumlahLog('TERBITKAN_TAGIHAN'));
    }

    // ---------------------------------------------------------------------
    // Setor dana escrow (UC-29)
    // ---------------------------------------------------------------------

    public function test_klien_menyetor_dana_tagihan_ditahan_dan_proyek_berjalan(): void
    {
        $invoice = $this->terbitkan();
        $klien = $this->klienDari($invoice);

        $this->actingAs($klien)
            ->post(route('tagihan.setor', $invoice), ['konfirmasi' => true])
            ->assertRedirect(route('tagihan.show', $invoice))
            ->assertSessionHasNoErrors();

        $invoice->refresh();
        $proyek = $invoice->proyek;

        $this->assertSame(StatusInvoice::DANA_DITAHAN, $invoice->status);
        $this->assertNotNull($invoice->waktu_bayar);
        $this->assertSame(StatusProyek::BERJALAN, $proyek->status);
        $this->assertNotNull($proyek->tgl_mulai);
        $this->assertDatabaseHas('log_aktivitas', ['aksi' => 'SETOR_ESCROW', 'user_id' => $klien->id, 'entitas_id' => $invoice->id]);
    }

    /**
     * Isi audit diambil dari event model, bukan dibaca ulang dari database, karena kolom jsonb
     * PostgreSQL tidak mempertahankan urutan kunci. assertSame ikut memeriksa urutan dan tipe.
     */
    public function test_data_audit_tagihan_lengkap_dengan_kunci_urutan_dan_format_tetap(): void
    {
        $audit = [];
        LogAktivitas::created(function (LogAktivitas $log) use (&$audit): void {
            $audit[$log->aksi] = [$log->data_lama, $log->data_baru];
        });
        $proyek = fn (): Proyek => $this->buatProyek('1234567.89');

        $this->travelTo('2026-12-01 03:00:00');
        $dilepas = $this->terbitkan($proyek());
        $awal = [
            'proyek_id' => $dilepas->proyek_id,
            'status' => 'Belum Dibayar',
            'nominal_proyek' => '1234567.89',
            'persen_biaya_klien' => '5.00',
            'biaya_klien' => '61728.39',
            'persen_biaya_freelancer' => '5.00',
            'biaya_freelancer' => '61728.39',
            'total' => '1296296.28',
            'jatuh_tempo' => '2026-12-03T03:00:00.000000Z',
            'waktu_bayar' => null,
            'waktu_lepas' => null,
            'waktu_kembali' => null,
            'waktu_batal' => null,
        ];
        $this->assertSame([null, $awal], $audit['TERBITKAN_TAGIHAN']);

        $dikembalikan = $this->terbitkan($proyek());
        $dibatalkan = $this->terbitkan($proyek());

        $this->travelTo('2026-12-01 04:00:00');
        $this->service->setor($this->klienDari($dikembalikan), $dikembalikan);
        $this->service->setor($this->klienDari($dilepas), $dilepas);
        $ditahan = array_replace($awal, ['status' => 'Dana Ditahan', 'waktu_bayar' => '2026-12-01T04:00:00.000000Z']);
        $this->assertSame([$awal, $ditahan], $audit['SETOR_ESCROW']);

        $this->travelTo('2026-12-01 05:00:00');
        $dilepas->proyek()->update(['status' => StatusProyek::SELESAI]);
        $mutasi = $this->service->lepasDana($dilepas->proyek_id)['mutasi'];
        $this->assertSame([$ditahan, array_replace($ditahan, [
            'status' => 'Dilepas',
            'waktu_lepas' => '2026-12-01T05:00:00.000000Z',
        ]) + ['nominal_bersih' => '1172839.50', 'mutasi_id' => $mutasi->id]], $audit['LEPAS_DANA_ESCROW']);

        $this->travelTo('2026-12-01 06:00:00');
        $dikembalikan->proyek()->update(['status' => StatusProyek::DIHENTIKAN]);
        $this->service->kembalikanDana($dikembalikan->proyek_id);
        $ditahan['proyek_id'] = $dikembalikan->proyek_id;
        $this->assertSame([$ditahan, array_replace($ditahan, [
            'status' => 'Dikembalikan',
            'waktu_kembali' => '2026-12-01T06:00:00.000000Z',
        ])], $audit['KEMBALIKAN_DANA_ESCROW']);

        $this->travelTo('2026-12-01 07:00:00');
        $this->service->batalkanOlehKlien($this->klienDari($dibatalkan), $dibatalkan);
        $awal['proyek_id'] = $dibatalkan->proyek_id;
        $this->assertSame([$awal, array_replace($awal, [
            'status' => 'Dibatalkan',
            'waktu_batal' => '2026-12-01T07:00:00.000000Z',
        ]) + ['alasan' => 'Tagihan escrow dibatalkan Klien']], $audit['BATALKAN_TAGIHAN']);
    }

    public function test_setor_ganda_tidak_diproses_dua_kali(): void
    {
        $invoice = $this->terbitkan();
        $klien = $this->klienDari($invoice);

        $this->actingAs($klien)->post(route('tagihan.setor', $invoice), ['konfirmasi' => true]);
        $waktuBayarPertama = $invoice->fresh()->waktu_bayar;

        $this->travel(5)->minutes();

        $this->actingAs($klien)
            ->post(route('tagihan.setor', $invoice), ['konfirmasi' => true])
            ->assertSessionHasNoErrors()
            ->assertSessionHas('success', 'Tagihan ini sudah disetor sebelumnya. Tidak ada dana yang diproses ulang.');

        $this->assertSame(1, $this->jumlahLog('SETOR_ESCROW'));
        $this->assertSame(1, LogAktivitas::query()
            ->where('aksi', 'TRANSISI_STATUS_PROYEK')
            ->where('entitas_id', $invoice->proyek_id)
            ->count());
        $this->assertTrue($invoice->fresh()->waktu_bayar->equalTo($waktuBayarPertama));
    }

    public function test_setor_ditolak_setelah_batas_waktu(): void
    {
        $invoice = $this->terbitkan();

        $this->travel(49)->hours();

        $this->actingAs($this->klienDari($invoice))
            ->post(route('tagihan.setor', $invoice), ['konfirmasi' => true])
            ->assertSessionHasErrors('tagihan');

        $this->assertSame(StatusInvoice::BELUM_DIBAYAR, $invoice->fresh()->status);
        $this->assertSame(StatusProyek::MENUNGGU_PENDANAAN, $invoice->proyek->fresh()->status);
    }

    public function test_setor_ditolak_tanpa_konfirmasi(): void
    {
        $invoice = $this->terbitkan();

        $this->actingAs($this->klienDari($invoice))
            ->post(route('tagihan.setor', $invoice), [])
            ->assertSessionHasErrors('konfirmasi');

        $this->assertSame(StatusInvoice::BELUM_DIBAYAR, $invoice->fresh()->status);
    }

    public function test_setor_ditolak_untuk_tagihan_dibatalkan(): void
    {
        $invoice = $this->terbitkan();
        $klien = $this->klienDari($invoice);
        $this->service->batalkanOlehKlien($klien, $invoice);

        $this->actingAs($klien)
            ->post(route('tagihan.setor', $invoice), ['konfirmasi' => true])
            ->assertSessionHasErrors('tagihan');

        $this->assertSame(StatusInvoice::DIBATALKAN, $invoice->fresh()->status);
        $this->assertSame(0, $this->jumlahLog('SETOR_ESCROW'));
    }

    public function test_setor_rollback_bila_transisi_proyek_gagal(): void
    {
        $invoice = $this->terbitkan();
        // Data tidak konsisten: proyek sudah Berjalan walaupun tagihan belum disetor.
        $invoice->proyek->update(['status' => StatusProyek::BERJALAN]);

        $this->actingAs($this->klienDari($invoice))
            ->post(route('tagihan.setor', $invoice), ['konfirmasi' => true])
            ->assertSessionHasErrors('status');

        $invoice->refresh();
        $this->assertSame(StatusInvoice::BELUM_DIBAYAR, $invoice->status);
        $this->assertNull($invoice->waktu_bayar);
        $this->assertSame(0, $this->jumlahLog('SETOR_ESCROW'));
    }

    // ---------------------------------------------------------------------
    // Pembatalan oleh Klien (UC-28)
    // ---------------------------------------------------------------------

    public function test_klien_membatalkan_tagihan_dan_proyek_ikut_dibatalkan(): void
    {
        $invoice = $this->terbitkan();
        $klien = $this->klienDari($invoice);

        $this->actingAs($klien)
            ->patch(route('tagihan.batal', $invoice), ['konfirmasi' => true])
            ->assertRedirect(route('tagihan.show', $invoice))
            ->assertSessionHasNoErrors();

        $invoice->refresh();
        $this->assertSame(StatusInvoice::DIBATALKAN, $invoice->status);
        $this->assertNotNull($invoice->waktu_batal);
        $this->assertSame(StatusProyek::DIBATALKAN, $invoice->proyek->status);
        $this->assertSame('Tagihan escrow dibatalkan Klien', $invoice->proyek->alasan_batal);
        $this->assertDatabaseHas('log_aktivitas', ['aksi' => 'BATALKAN_TAGIHAN', 'user_id' => $klien->id]);
    }

    public function test_pembatalan_ditolak_setelah_dana_disetor(): void
    {
        $invoice = $this->terbitkan();
        $klien = $this->klienDari($invoice);
        $this->service->setor($klien, $invoice);

        $this->actingAs($klien)
            ->patch(route('tagihan.batal', $invoice), ['konfirmasi' => true])
            ->assertSessionHasErrors(['tagihan' => 'Tagihan sudah disetor sehingga tidak dapat dibatalkan.']);

        $this->assertSame(StatusInvoice::DANA_DITAHAN, $invoice->fresh()->status);
        $this->assertSame(StatusProyek::BERJALAN, $invoice->proyek->fresh()->status);
    }

    public function test_pembatalan_kedua_ditolak(): void
    {
        $invoice = $this->terbitkan();
        $klien = $this->klienDari($invoice);
        $this->service->batalkanOlehKlien($klien, $invoice);

        $this->actingAs($klien)
            ->patch(route('tagihan.batal', $invoice), ['konfirmasi' => true])
            ->assertSessionHasErrors(['tagihan' => 'Tagihan sudah dibatalkan.']);

        $this->assertSame(1, $this->jumlahLog('BATALKAN_TAGIHAN'));
    }

    // ---------------------------------------------------------------------
    // Otorisasi
    // ---------------------------------------------------------------------

    public function test_tamu_diarahkan_ke_login(): void
    {
        $invoice = $this->terbitkan();

        $this->get(route('tagihan.index'))->assertRedirect(route('login'));
        $this->post(route('tagihan.setor', $invoice), ['konfirmasi' => true])->assertRedirect(route('login'));
        $this->get(route('admin.escrow.index'))->assertRedirect(route('login'));

        $this->assertSame(StatusInvoice::BELUM_DIBAYAR, $invoice->fresh()->status);
    }

    public function test_klien_lain_tidak_dapat_melihat_menyetor_atau_membatalkan(): void
    {
        $invoice = $this->terbitkan();
        $lain = $this->klienLain();

        $this->actingAs($lain)->get(route('tagihan.show', $invoice))->assertForbidden();
        $this->actingAs($lain)->post(route('tagihan.setor', $invoice), ['konfirmasi' => true])->assertForbidden();
        $this->actingAs($lain)->patch(route('tagihan.batal', $invoice), ['konfirmasi' => true])->assertForbidden();

        $this->assertSame(StatusInvoice::BELUM_DIBAYAR, $invoice->fresh()->status);
    }

    public function test_freelancer_hanya_dapat_melihat_tagihan_proyeknya(): void
    {
        $invoice = $this->terbitkan();
        $freelancer = $this->freelancerDari($invoice);

        $this->actingAs($freelancer)
            ->get(route('tagihan.show', $invoice))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('tagihan/show')
                ->where('tagihan.id', $invoice->id)
                ->where('izin.setor', false)
                ->where('izin.batal', false));

        $this->actingAs($freelancer)->post(route('tagihan.setor', $invoice), ['konfirmasi' => true])->assertForbidden();
        $this->actingAs($freelancer)->patch(route('tagihan.batal', $invoice), ['konfirmasi' => true])->assertForbidden();

        $freelancerLain = User::factory()->create(['role' => Role::FREELANCER]);
        FreelancerProfile::create(['user_id' => $freelancerLain->id, 'bio' => 'Lain', 'total_bulan_pengalaman' => 1]);
        $this->actingAs($freelancerLain)->get(route('tagihan.show', $invoice))->assertForbidden();
    }

    public function test_admin_tidak_dapat_menyetor_dan_non_admin_tidak_dapat_memantau_escrow(): void
    {
        $invoice = $this->terbitkan();
        $admin = User::factory()->create(['role' => Role::ADMIN]);

        $this->actingAs($admin)->post(route('tagihan.setor', $invoice), ['konfirmasi' => true])->assertForbidden();
        $this->actingAs($this->klienDari($invoice))->get(route('admin.escrow.index'))->assertForbidden();
        $this->actingAs($this->freelancerDari($invoice))->get(route('admin.escrow.index'))->assertForbidden();

        $this->assertSame(StatusInvoice::BELUM_DIBAYAR, $invoice->fresh()->status);
    }

    // ---------------------------------------------------------------------
    // Halaman daftar dan pemantauan
    // ---------------------------------------------------------------------

    public function test_daftar_tagihan_hanya_memuat_milik_sendiri(): void
    {
        $milikSaya = $this->terbitkan();
        $this->terbitkan(); // tagihan pasangan lain

        $this->actingAs($this->klienDari($milikSaya))
            ->get(route('tagihan.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('tagihan/index')
                ->has('tagihan.data', 1)
                ->where('tagihan.data.0.id', $milikSaya->id)
                ->where('tagihan.data.0.dapat_disetor', true)
                ->where('tagihan.data.0.total', '1575000.00'));

        $this->actingAs($this->freelancerDari($milikSaya))
            ->get(route('tagihan.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('tagihan.data', 1)
                ->where('tagihan.data.0.id', $milikSaya->id)
                ->where('tagihan.data.0.dapat_disetor', false));
    }

    public function test_pintasan_simulasi_hanya_membuka_konfirmasi_untuk_klien_dengan_tagihan_aktif(): void
    {
        $invoice = $this->terbitkan();
        $url = route('tagihan.show', ['invoice' => $invoice, 'aksi' => 'simulasi']);

        $this->actingAs($this->klienDari($invoice))->get($url)
            ->assertInertia(fn (Assert $page) => $page->where('buka_simulasi', true));
        $this->assertSame(StatusInvoice::BELUM_DIBAYAR, $invoice->refresh()->status);

        $this->actingAs($this->freelancerDari($invoice))->get($url)
            ->assertInertia(fn (Assert $page) => $page->where('buka_simulasi', false));

        $this->travel(49)->hours();

        $this->actingAs($this->klienDari($invoice))->get($url)
            ->assertInertia(fn (Assert $page) => $page->where('buka_simulasi', false));
        $this->get(route('tagihan.index'))
            ->assertInertia(fn (Assert $page) => $page->where('tagihan.data.0.dapat_disetor', false));
    }

    public function test_daftar_tagihan_dapat_disaring_status_tanpa_membuka_milik_orang_lain(): void
    {
        $milikSaya = $this->terbitkan();
        $this->actingAs($this->klienDari($milikSaya))->post(route('tagihan.setor', $milikSaya), ['konfirmasi' => true]);
        $lain = $this->terbitkan();

        $this->actingAs($this->klienDari($milikSaya))
            ->get(route('tagihan.index', ['status' => 'Dana Ditahan']))
            ->assertInertia(fn (Assert $page) => $page
                ->has('tagihan.data', 1)
                ->where('tagihan.data.0.id', $milikSaya->id)
                ->where('filter.status', 'Dana Ditahan'));

        $this->actingAs($this->klienDari($milikSaya))
            ->get(route('tagihan.index', ['status' => 'Belum Dibayar']))
            ->assertInertia(fn (Assert $page) => $page
                ->has('tagihan.data', 0)
                ->where('filter.status', 'Belum Dibayar'));

        $this->actingAs($this->klienDari($milikSaya))
            ->get(route('tagihan.index', ['status' => 'tidak-valid']))
            ->assertInertia(fn (Assert $page) => $page
                ->has('tagihan.data', 1)
                ->where('filter.status', null));

        $this->assertSame($milikSaya->id, $milikSaya->fresh()->id);
        $this->assertNotSame($milikSaya->proyek_id, $lain->proyek_id);
    }

    public function test_rincian_klien_menampilkan_izin_setor_dan_batal(): void
    {
        $invoice = $this->terbitkan();

        $this->actingAs($this->klienDari($invoice))
            ->get(route('tagihan.show', $invoice))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('tagihan/show')
                ->where('tagihan.persen_biaya_klien', '5.00')
                ->where('tagihan.biaya_klien', '75000.00')
                ->where('tagihan.total', '1575000.00')
                ->where('izin.setor', true)
                ->where('izin.batal', true));

        $this->travel(49)->hours();

        $this->actingAs($this->klienDari($invoice))
            ->get(route('tagihan.show', $invoice))
            ->assertInertia(fn (Assert $page) => $page
                ->where('tagihan.lewat_jatuh_tempo', true)
                ->where('izin.setor', false));
    }

    public function test_progres_escrow_memuat_waktu_terbit_dan_reload_parsial_mengikuti_status(): void
    {
        $this->travelTo('2026-12-16 03:00:00');
        $invoice = $this->terbitkan();
        $klien = $this->klienDari($invoice);

        $this->actingAs($this->freelancerDari($invoice))
            ->get(route('tagihan.show', $invoice))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('tagihan.waktu_terbit', '2026-12-16T03:00:00.000000Z')
                ->where('tagihan.waktu_bayar', null)
                ->where('tagihan.kendala_aktif', false));

        $this->travelTo('2026-12-16 05:30:00');

        $this->actingAs($klien)
            ->get(route('tagihan.show', $invoice))
            ->assertOk()
            ->assertInertia(function (Assert $page) use ($klien, $invoice): void {
                $page->has('nav_counts')
                    ->where('tagihan.status', 'Belum Dibayar')
                    ->where('izin.setor', true);

                // Status berubah setelah halaman dibuka; polling hanya meminta tagihan dan izin.
                $this->service->setor($klien, $invoice);

                $page->reloadOnly(['tagihan', 'izin'], fn (Assert $reload) => $reload
                    ->where('tagihan.status', 'Dana Ditahan')
                    ->where('tagihan.waktu_terbit', '2026-12-16T03:00:00.000000Z')
                    ->where('tagihan.waktu_bayar', '2026-12-16T05:30:00.000000Z')
                    ->where('izin.setor', false)
                    ->where('izin.batal', false)
                    ->missing('nav_counts'));
            });
    }

    public function test_admin_memantau_ringkasan_dan_filter_escrow(): void
    {
        $belumDibayar = $this->terbitkan();
        $disetor = $this->terbitkan();
        $this->service->setor($this->klienDari($disetor), $disetor);
        $admin = User::factory()->create(['role' => Role::ADMIN]);

        $this->actingAs($admin)
            ->get(route('admin.escrow.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/escrow/index')
                ->has('tagihan.data', 2)
                ->has('ringkasan', 6)
                ->where('ringkasan.0', ['status' => 'Belum Dibayar', 'jumlah' => 1, 'total' => '1575000.00'])
                ->where('ringkasan.1', ['status' => 'Dana Ditahan', 'jumlah' => 1, 'total' => '1575000.00']));

        $this->actingAs($admin)
            ->get(route('admin.escrow.index', ['status' => 'Dana Ditahan']))
            ->assertInertia(fn (Assert $page) => $page
                ->has('tagihan.data', 1)
                ->where('tagihan.data.0.id', $disetor->id)
                ->where('filter.status', 'Dana Ditahan'));

        $this->actingAs($admin)
            ->get(route('admin.escrow.index', ['status' => 'tidak-valid']))
            ->assertInertia(fn (Assert $page) => $page
                ->has('tagihan.data', 2)
                ->where('filter.status', null));

        $this->assertNotSame($belumDibayar->id, $disetor->id);
    }

    // ---------------------------------------------------------------------
    // Pembatalan otomatis oleh scheduler (UC-29 6a)
    // ---------------------------------------------------------------------

    public function test_scheduler_membatalkan_tagihan_kedaluwarsa_saja(): void
    {
        $kedaluwarsa = $this->terbitkan();
        $disetor = $this->terbitkan();
        $this->service->setor($this->klienDari($disetor), $disetor);

        $this->travel(47)->hours();
        $masihAktif = $this->terbitkan();
        $this->travel(2)->hours(); // tagihan pertama lewat 49 jam, yang baru baru 2 jam

        $this->artisan('tagihan:batalkan-kedaluwarsa')
            ->expectsOutput('Tagihan escrow kedaluwarsa dibatalkan: 1.')
            ->assertSuccessful();

        $kedaluwarsa->refresh();
        $this->assertSame(StatusInvoice::DIBATALKAN, $kedaluwarsa->status);
        $this->assertNotNull($kedaluwarsa->waktu_batal);
        $this->assertSame(StatusProyek::DIBATALKAN, $kedaluwarsa->proyek->status);
        $this->assertSame('Batas waktu setoran escrow terlewati', $kedaluwarsa->proyek->alasan_batal);

        $this->assertSame(StatusInvoice::BELUM_DIBAYAR, $masihAktif->fresh()->status);
        $this->assertSame(StatusInvoice::DANA_DITAHAN, $disetor->fresh()->status);
        $this->assertSame(StatusProyek::BERJALAN, $disetor->proyek->fresh()->status);

        $this->assertDatabaseHas('log_aktivitas', [
            'aksi' => 'BATALKAN_TAGIHAN_OTOMATIS',
            'entitas_id' => $kedaluwarsa->id,
            'user_id' => null,
        ]);

        // Dijalankan ulang tidak memproses apa pun lagi.
        $this->artisan('tagihan:batalkan-kedaluwarsa')
            ->expectsOutput('Tagihan escrow kedaluwarsa dibatalkan: 0.')
            ->assertSuccessful();
        $this->assertSame(1, $this->jumlahLog('BATALKAN_TAGIHAN_OTOMATIS'));
    }

    public function test_scheduler_tetap_membatalkan_tagihan_bila_proyek_sudah_dibatalkan(): void
    {
        $invoice = $this->terbitkan();
        $invoice->proyek->update(['status' => StatusProyek::DIBATALKAN]);

        $this->travel(49)->hours();

        $this->assertSame(1, $this->service->batalkanKedaluwarsa());
        $this->assertSame(StatusInvoice::DIBATALKAN, $invoice->fresh()->status);
    }

    public function test_command_pembatalan_terdaftar_di_scheduler_setiap_menit(): void
    {
        $events = collect(app(Schedule::class)->events())
            ->filter(fn (Event $e) => str_contains((string) $e->command, 'tagihan:batalkan-kedaluwarsa'));

        $this->assertCount(1, $events, 'Command tagihan harus dijadwalkan tepat sekali.');
        $event = $events->first();
        $this->assertSame('* * * * *', $event->expression);
        $this->assertTrue($event->withoutOverlapping);
    }
}
