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
use App\Modules\Pembayaran\Models\Dompet;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Pembayaran\Models\MutasiDompet;
use App\Modules\Pembayaran\Services\TagihanEscrowService;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Enums\StatusTask;
use App\Modules\Proyek\Models\DiskusiProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\LogAktivitas;
use Database\Seeders\PengaturanSistemSeeder;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Assert;
use RuntimeException;
use Tests\TestCase;

/**
 * PBI-M6-05 (KE-28) — Laporan kendala (UC-31) dan keputusan pengembalian dana (UC-32).
 *
 * Proyek Berjalan disiapkan lewat alur nyata M6-03 (terbitkan tagihan + setor) sehingga
 * tagihan berstatus Dana Ditahan dan log_aktivitas terisi untuk pengujian timeline.
 * CI memakai SQLite sehingga lockForUpdate tidak diuji nyata; idempotensi diuji lewat
 * pemanggilan berulang dan indeks unik parsial laporan aktif.
 */
class LaporanKendalaTest extends TestCase
{
    use RefreshDatabase;

    private const DESKRIPSI = 'Freelancer belum mengirim bukti kerja milestone pertama yang sudah lewat tenggat.';

    private const TANGGAPAN = 'Sudah ditinjau berdasarkan bukti dan timeline proyek.';

    private TagihanEscrowService $tagihan;

    private LaporanKendalaService $service;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(PengaturanSistemSeeder::class);
        $this->tagihan = app(TagihanEscrowService::class);
        $this->service = app(LaporanKendalaService::class);
        $this->admin = User::factory()->create(['role' => Role::ADMIN, 'name' => 'Admin Kendala']);
    }

    // ---------------------------------------------------------------------
    // Fixture
    // ---------------------------------------------------------------------

    /**
     * Proyek Berjalan dengan tagihan Dana Ditahan, dibentuk lewat service M6-03.
     *
     * @return array{proyek: Proyek, klien: User, freelancer: User, invoice: Invoice}
     */
    private function proyekDidanai(string $harga = '1000000.00'): array
    {
        $klien = User::factory()->create(['role' => Role::KLIEN, 'name' => 'Klien Pelapor']);
        $klienProfile = KlienProfile::create(['user_id' => $klien->id, 'nama_organisasi' => 'PT Pelapor']);
        $freelancer = User::factory()->create(['role' => Role::FREELANCER, 'name' => 'Freelancer Proyek']);
        $freelancerProfile = FreelancerProfile::create(['user_id' => $freelancer->id, 'total_bulan_pengalaman' => 6]);

        $proyek = Proyek::create([
            'klien_profile_id' => $klienProfile->id,
            'freelancer_profile_id' => $freelancerProfile->id,
            'status' => StatusProyek::MENUNGGU_PENDANAAN,
            'harga_disepakati' => $harga,
        ]);

        $invoice = $this->tagihan->terbitkanTagihan($proyek->id, $klien->id);
        $this->tagihan->setor($klien, $invoice);

        return [
            'proyek' => $proyek->refresh(),
            'klien' => $klien,
            'freelancer' => $freelancer,
            'invoice' => $invoice->refresh(),
        ];
    }

    /**
     * @param  array{proyek: Proyek, klien: User}  $data
     */
    private function lapor(array $data, KategoriKendala $kategori = KategoriKendala::KETERLAMBATAN_PENGERJAAN): LaporanKendala
    {
        return $this->service->buat($data['klien'], $data['proyek']->id, $kategori, self::DESKRIPSI);
    }

    /**
     * @param  array{proyek: Proyek, klien: User}  $data
     */
    private function laporDiproses(array $data): LaporanKendala
    {
        $laporan = $this->lapor($data);
        $this->service->proses($this->admin, $laporan);

        return $laporan->refresh();
    }

    /**
     * @return array<string, mixed>
     */
    private function isianLaporan(int $proyekId, array $timpa = []): array
    {
        return array_merge([
            'proyek_id' => $proyekId,
            'kategori' => KategoriKendala::KOMUNIKASI->value,
            'deskripsi' => self::DESKRIPSI,
            'konfirmasi' => true,
        ], $timpa);
    }

    /**
     * @return array<string, mixed>
     */
    private function isianKeputusan(KeputusanKendala $keputusan, string $tanggapan = self::TANGGAPAN): array
    {
        return ['keputusan' => $keputusan->value, 'tanggapan_admin' => $tanggapan, 'konfirmasi' => true];
    }

    private function jumlahLog(string $aksi): int
    {
        return LogAktivitas::query()->where('aksi', $aksi)->count();
    }

    // ---------------------------------------------------------------------
    // Alur normal
    // ---------------------------------------------------------------------

    public function test_klien_membuat_laporan_untuk_proyek_berjalan(): void
    {
        $data = $this->proyekDidanai();

        $response = $this->actingAs($data['klien'])->post(route('kendala.store'), $this->isianLaporan($data['proyek']->id));

        $laporan = LaporanKendala::query()->sole();
        $response->assertRedirect(route('kendala.show', $laporan))->assertSessionHas('success');
        $this->assertSame(StatusLaporanKendala::DILAPORKAN, $laporan->status);
        $this->assertSame(KategoriKendala::KOMUNIKASI, $laporan->kategori);
        $this->assertSame($data['klien']->id, $laporan->pelapor_id);
        $this->assertNull($laporan->keputusan);

        $log = LogAktivitas::query()->where('aksi', 'BUAT_LAPORAN_KENDALA')->sole();
        $this->assertSame($data['klien']->id, $log->user_id);
        $this->assertNull($log->data_lama);
        $this->assertSame('Dilaporkan', $log->data_baru['status']);
    }

    public function test_daftar_klien_menampilkan_laporan_dan_hanya_proyek_yang_dapat_dilaporkan(): void
    {
        $dilaporkan = $this->proyekDidanai();
        $this->lapor($dilaporkan);
        $proyekLain = Proyek::create([
            'klien_profile_id' => $dilaporkan['proyek']->klien_profile_id,
            'freelancer_profile_id' => $dilaporkan['proyek']->freelancer_profile_id,
            'status' => StatusProyek::BERJALAN,
            'harga_disepakati' => '500000.00',
        ]);
        Proyek::create([
            'klien_profile_id' => $dilaporkan['proyek']->klien_profile_id,
            'freelancer_profile_id' => $dilaporkan['proyek']->freelancer_profile_id,
            'status' => StatusProyek::MENUNGGU_PENDANAAN,
            'harga_disepakati' => '700000.00',
        ]);

        $this->actingAs($dilaporkan['klien'])
            ->get(route('kendala.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('kendala/index')
                ->where('peran', 'Klien')
                ->where('izin.buat', true)
                ->has('laporan.data', 1)
                ->where('laporan.data.0.mitra', 'Freelancer Proyek')
                ->has('proyekTersedia', 1)
                ->where('proyekTersedia.0.id', $proyekLain->id)
                ->where('opsiKategori', KategoriKendala::nilai()));
    }

    public function test_freelancer_melihat_laporan_proyeknya_tanpa_izin_membuat(): void
    {
        $data = $this->proyekDidanai();
        $this->lapor($data);

        $this->actingAs($data['freelancer'])
            ->get(route('kendala.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('peran', 'Freelancer')
                ->where('izin.buat', false)
                ->where('proyekTersedia', [])
                ->has('laporan.data', 1)
                ->where('laporan.data.0.mitra', 'PT Pelapor'));
    }

    public function test_klien_dan_freelancer_melihat_keputusan_dan_tanggapan_admin(): void
    {
        $data = $this->proyekDidanai();
        $laporan = $this->laporDiproses($data);
        $this->service->putuskan($this->admin, $laporan, KeputusanKendala::LANJUTKAN_PROYEK, self::TANGGAPAN);

        foreach ([$data['klien'], $data['freelancer']] as $user) {
            $this->actingAs($user)
                ->get(route('kendala.show', $laporan))
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->component('kendala/show')
                    ->where('laporan.status', 'Selesai')
                    ->where('laporan.keputusan', 'Lanjutkan Proyek')
                    ->where('laporan.tanggapan_admin', self::TANGGAPAN)
                    ->where('laporan.deskripsi', self::DESKRIPSI));
        }
    }

    public function test_admin_memproses_laporan(): void
    {
        $data = $this->proyekDidanai();
        $laporan = $this->lapor($data);

        $this->actingAs($this->admin)
            ->patch(route('admin.kendala.proses', $laporan), ['konfirmasi' => true])
            ->assertRedirect(route('admin.kendala.show', $laporan))
            ->assertSessionHas('success');

        $this->assertSame(StatusLaporanKendala::DIPROSES, $laporan->refresh()->status);
        $log = LogAktivitas::query()->where('aksi', 'PROSES_LAPORAN_KENDALA')->sole();
        $this->assertSame($this->admin->id, $log->user_id);
        $this->assertSame('Dilaporkan', $log->data_lama['status']);
        $this->assertSame('Diproses', $log->data_baru['status']);
    }

    public function test_kembalikan_dana_menghentikan_proyek_dan_mengembalikan_tagihan(): void
    {
        $data = $this->proyekDidanai();
        $laporan = $this->laporDiproses($data);

        $this->actingAs($this->admin)
            ->patch(route('admin.kendala.putuskan', $laporan), $this->isianKeputusan(KeputusanKendala::KEMBALIKAN_DANA))
            ->assertRedirect(route('admin.kendala.show', $laporan))
            ->assertSessionHas('success');

        $laporan->refresh();
        $invoice = $data['invoice']->refresh();
        $this->assertSame(StatusLaporanKendala::SELESAI, $laporan->status);
        $this->assertSame(KeputusanKendala::KEMBALIKAN_DANA, $laporan->keputusan);
        $this->assertSame(self::TANGGAPAN, $laporan->tanggapan_admin);
        $this->assertSame(StatusProyek::DIHENTIKAN, $data['proyek']->refresh()->status);
        $this->assertSame(StatusInvoice::DIKEMBALIKAN, $invoice->status);
        $this->assertNotNull($invoice->waktu_kembali);

        $logRefund = LogAktivitas::query()->where('aksi', 'KEMBALIKAN_DANA_ESCROW')->sole();
        $this->assertSame($this->admin->id, $logRefund->user_id);
        $this->assertSame('Dana Ditahan', $logRefund->data_lama['status']);
        $this->assertSame('Dikembalikan', $logRefund->data_baru['status']);
        $this->assertNotNull($logRefund->data_baru['waktu_kembali']);

        $logPutus = LogAktivitas::query()->where('aksi', 'PUTUSKAN_LAPORAN_KENDALA')->sole();
        $this->assertSame('Diproses', $logPutus->data_lama['status']);
        $this->assertSame('Kembalikan Dana', $logPutus->data_baru['keputusan']);
        $this->assertSame(self::TANGGAPAN, $logPutus->data_baru['tanggapan_admin']);
    }

    public function test_kembalikan_dana_tidak_membuat_mutasi_dompet_freelancer(): void
    {
        $data = $this->proyekDidanai();
        $laporan = $this->laporDiproses($data);

        $this->service->putuskan($this->admin, $laporan, KeputusanKendala::KEMBALIKAN_DANA, self::TANGGAPAN);

        $this->assertSame(0, MutasiDompet::query()->count());
        $this->assertSame(
            0,
            Dompet::query()->where('saldo', '>', 0)->count(),
            'Refund ke Klien bersifat simulasi dan tidak mengkredit dompet Freelancer.'
        );
    }

    public function test_lanjutkan_proyek_tidak_mengubah_proyek_dan_tagihan(): void
    {
        $data = $this->proyekDidanai();
        $laporan = $this->laporDiproses($data);

        $this->actingAs($this->admin)
            ->patch(route('admin.kendala.putuskan', $laporan), $this->isianKeputusan(KeputusanKendala::LANJUTKAN_PROYEK))
            ->assertRedirect(route('admin.kendala.show', $laporan));

        $this->assertSame(StatusLaporanKendala::SELESAI, $laporan->refresh()->status);
        $this->assertSame(KeputusanKendala::LANJUTKAN_PROYEK, $laporan->keputusan);
        $this->assertSame(StatusProyek::BERJALAN, $data['proyek']->refresh()->status);
        $invoice = $data['invoice']->refresh();
        $this->assertSame(StatusInvoice::DANA_DITAHAN, $invoice->status);
        $this->assertNull($invoice->waktu_kembali);
        $this->assertSame(0, $this->jumlahLog('KEMBALIKAN_DANA_ESCROW'));
    }

    public function test_rincian_tagihan_menampilkan_waktu_kembali_setelah_refund(): void
    {
        $data = $this->proyekDidanai();
        $this->service->putuskan($this->admin, $this->laporDiproses($data), KeputusanKendala::KEMBALIKAN_DANA, self::TANGGAPAN);

        $this->actingAs($data['klien'])
            ->get(route('tagihan.show', $data['invoice']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('tagihan.status', 'Dikembalikan')
                ->where('tagihan.waktu_kembali', fn ($nilai) => is_string($nilai) && $nilai !== '')
                ->where('izin.setor', false));
    }

    // ---------------------------------------------------------------------
    // Alur gagal: validasi laporan (UC-31 4a)
    // ---------------------------------------------------------------------

    public function test_deskripsi_kosong_ditolak(): void
    {
        $data = $this->proyekDidanai();

        $this->actingAs($data['klien'])
            ->post(route('kendala.store'), $this->isianLaporan($data['proyek']->id, ['deskripsi' => '   ']))
            ->assertSessionHasErrors(['deskripsi' => 'Deskripsi kendala wajib diisi.']);

        $this->assertSame(0, LaporanKendala::query()->count());
    }

    public function test_deskripsi_terlalu_pendek_ditolak(): void
    {
        $data = $this->proyekDidanai();

        $this->actingAs($data['klien'])
            ->post(route('kendala.store'), $this->isianLaporan($data['proyek']->id, ['deskripsi' => 'Terlambat.']))
            ->assertSessionHasErrors(['deskripsi' => 'Deskripsi kendala minimal 20 karakter.']);
    }

    public function test_kategori_tidak_valid_dan_tanpa_konfirmasi_ditolak(): void
    {
        $data = $this->proyekDidanai();

        $this->actingAs($data['klien'])
            ->post(route('kendala.store'), $this->isianLaporan($data['proyek']->id, [
                'kategori' => 'Penipuan',
                'konfirmasi' => false,
            ]))
            ->assertSessionHasErrors([
                'kategori' => 'Kategori kendala tidak valid.',
                'konfirmasi' => 'Konfirmasi laporan wajib disetujui.',
            ]);

        $this->assertSame(0, LaporanKendala::query()->count());
    }

    public function test_proyek_yang_tidak_berjalan_tidak_dapat_dilaporkan(): void
    {
        $data = $this->proyekDidanai();

        foreach ([StatusProyek::MENUNGGU_PENDANAAN, StatusProyek::SELESAI, StatusProyek::DIHENTIKAN, StatusProyek::DIBATALKAN] as $status) {
            $data['proyek']->update(['status' => $status]);

            $this->actingAs($data['klien'])
                ->post(route('kendala.store'), $this->isianLaporan($data['proyek']->id))
                ->assertSessionHasErrors(['proyek_id' => 'Kendala hanya dapat dilaporkan pada proyek berstatus Berjalan.']);
        }

        $this->assertSame(0, LaporanKendala::query()->count());
    }

    public function test_proyek_yang_tidak_ada_ditolak(): void
    {
        $data = $this->proyekDidanai();

        $this->actingAs($data['klien'])
            ->post(route('kendala.store'), $this->isianLaporan(999999))
            ->assertSessionHasErrors(['proyek_id' => 'Proyek yang dilaporkan tidak ditemukan.']);
    }

    // ---------------------------------------------------------------------
    // Alur gagal: keputusan Admin (UC-32 4a)
    // ---------------------------------------------------------------------

    public function test_putuskan_sebelum_diproses_ditolak(): void
    {
        $data = $this->proyekDidanai();
        $laporan = $this->lapor($data);

        $this->actingAs($this->admin)
            ->patch(route('admin.kendala.putuskan', $laporan), $this->isianKeputusan(KeputusanKendala::KEMBALIKAN_DANA))
            ->assertSessionHasErrors(['laporan' => 'Proses laporan terlebih dahulu sebelum memberi keputusan.']);

        $this->assertSame(StatusLaporanKendala::DILAPORKAN, $laporan->refresh()->status);
        $this->assertSame(StatusProyek::BERJALAN, $data['proyek']->refresh()->status);
        $this->assertSame(StatusInvoice::DANA_DITAHAN, $data['invoice']->refresh()->status);
    }

    public function test_keputusan_tidak_valid_ditolak(): void
    {
        $laporan = $this->laporDiproses($this->proyekDidanai());

        $this->actingAs($this->admin)
            ->patch(route('admin.kendala.putuskan', $laporan), [
                'keputusan' => 'Tolak Laporan',
                'tanggapan_admin' => self::TANGGAPAN,
                'konfirmasi' => true,
            ])
            ->assertSessionHasErrors(['keputusan' => 'Keputusan tidak valid.']);

        $this->assertSame(StatusLaporanKendala::DIPROSES, $laporan->refresh()->status);
    }

    public function test_tanggapan_kosong_ditolak_untuk_kedua_keputusan(): void
    {
        $laporan = $this->laporDiproses($this->proyekDidanai());

        foreach (KeputusanKendala::cases() as $keputusan) {
            foreach (['', '      '] as $tanggapan) {
                $this->actingAs($this->admin)
                    ->patch(route('admin.kendala.putuskan', $laporan), $this->isianKeputusan($keputusan, $tanggapan))
                    ->assertSessionHasErrors(['tanggapan_admin' => 'Tanggapan keputusan wajib diisi minimal 10 karakter.']);
            }
        }

        $this->assertSame(StatusLaporanKendala::DIPROSES, $laporan->refresh()->status);
        $this->assertSame(0, $this->jumlahLog('PUTUSKAN_LAPORAN_KENDALA'));
    }

    public function test_tanggapan_kurang_dari_sepuluh_karakter_ditolak_untuk_kedua_keputusan(): void
    {
        $laporan = $this->laporDiproses($this->proyekDidanai());

        foreach (KeputusanKendala::cases() as $keputusan) {
            $this->actingAs($this->admin)
                ->patch(route('admin.kendala.putuskan', $laporan), $this->isianKeputusan($keputusan, 'Oke saja'))
                ->assertSessionHasErrors(['tanggapan_admin' => 'Tanggapan keputusan wajib diisi minimal 10 karakter.']);
        }

        $this->assertSame(StatusLaporanKendala::DIPROSES, $laporan->refresh()->status);
    }

    public function test_service_menolak_tanggapan_pendek_tanpa_mengubah_data(): void
    {
        $data = $this->proyekDidanai();
        $laporan = $this->laporDiproses($data);

        try {
            $this->service->putuskan($this->admin, $laporan, KeputusanKendala::KEMBALIKAN_DANA, "  pendek \n");
            $this->fail('Tanggapan pendek seharusnya ditolak service.');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('tanggapan_admin', $e->errors());
        }

        $this->assertSame(StatusLaporanKendala::DIPROSES, $laporan->refresh()->status);
        $this->assertNull($laporan->tanggapan_admin);
        $this->assertSame(StatusProyek::BERJALAN, $data['proyek']->refresh()->status);
        $this->assertSame(StatusInvoice::DANA_DITAHAN, $data['invoice']->refresh()->status);
    }

    // ---------------------------------------------------------------------
    // Otorisasi per peran
    // ---------------------------------------------------------------------

    public function test_freelancer_dan_admin_tidak_dapat_membuat_laporan(): void
    {
        $data = $this->proyekDidanai();

        $this->actingAs($data['freelancer'])->post(route('kendala.store'), $this->isianLaporan($data['proyek']->id))->assertForbidden();
        $this->actingAs($this->admin)->post(route('kendala.store'), $this->isianLaporan($data['proyek']->id))->assertForbidden();

        $this->assertSame(0, LaporanKendala::query()->count());
    }

    public function test_klien_lain_tidak_dapat_melaporkan_proyek_milik_orang_lain(): void
    {
        $data = $this->proyekDidanai();
        $klienLain = User::factory()->create(['role' => Role::KLIEN]);
        KlienProfile::create(['user_id' => $klienLain->id, 'nama_organisasi' => 'PT Lain']);

        $this->actingAs($klienLain)->post(route('kendala.store'), $this->isianLaporan($data['proyek']->id))->assertForbidden();

        $this->assertSame(0, LaporanKendala::query()->count());
    }

    public function test_klien_tanpa_profil_tidak_dapat_membuat_laporan(): void
    {
        $data = $this->proyekDidanai();
        $klienTanpaProfil = User::factory()->create(['role' => Role::KLIEN]);

        $this->actingAs($klienTanpaProfil)->post(route('kendala.store'), $this->isianLaporan($data['proyek']->id))->assertForbidden();
    }

    public function test_klien_dan_freelancer_lain_tidak_dapat_melihat_laporan(): void
    {
        $laporan = $this->lapor($this->proyekDidanai());
        $lain = $this->proyekDidanai('2000000.00');

        $this->actingAs($lain['klien'])->get(route('kendala.show', $laporan))->assertForbidden();
        $this->actingAs($lain['freelancer'])->get(route('kendala.show', $laporan))->assertForbidden();
        $this->actingAs($lain['klien'])->get(route('kendala.index'))
            ->assertInertia(fn (Assert $page) => $page->has('laporan.data', 0));
    }

    public function test_non_admin_ditolak_di_seluruh_rute_admin(): void
    {
        $data = $this->proyekDidanai();
        $laporan = $this->laporDiproses($data);

        foreach ([$data['klien'], $data['freelancer']] as $user) {
            $this->actingAs($user)->get(route('admin.kendala.index'))->assertForbidden();
            $this->actingAs($user)->get(route('admin.kendala.show', $laporan))->assertForbidden();
            $this->actingAs($user)->patch(route('admin.kendala.proses', $laporan), ['konfirmasi' => true])->assertForbidden();
            $this->actingAs($user)
                ->patch(route('admin.kendala.putuskan', $laporan), $this->isianKeputusan(KeputusanKendala::KEMBALIKAN_DANA))
                ->assertForbidden();
        }

        $this->assertSame(StatusLaporanKendala::DIPROSES, $laporan->refresh()->status);
        $this->assertSame(StatusInvoice::DANA_DITAHAN, $data['invoice']->refresh()->status);
    }

    public function test_admin_tidak_membuka_halaman_laporan_milik_pengguna(): void
    {
        $laporan = $this->lapor($this->proyekDidanai());

        $this->actingAs($this->admin)->get(route('kendala.index'))->assertForbidden();
        $this->actingAs($this->admin)->get(route('kendala.show', $laporan))->assertForbidden();
    }

    public function test_tamu_diarahkan_ke_login(): void
    {
        $laporan = $this->lapor($this->proyekDidanai());

        $this->get(route('kendala.index'))->assertRedirect(route('login'));
        $this->get(route('admin.kendala.show', $laporan))->assertRedirect(route('login'));
        $this->patch(route('admin.kendala.proses', $laporan), ['konfirmasi' => true])->assertRedirect(route('login'));
    }

    public function test_service_menolak_proses_dan_putuskan_oleh_non_admin(): void
    {
        $data = $this->proyekDidanai();
        $laporan = $this->lapor($data);

        try {
            $this->service->proses($data['klien'], $laporan);
            $this->fail('Klien seharusnya tidak dapat memproses laporan.');
        } catch (AuthorizationException) {
            $this->assertSame(StatusLaporanKendala::DILAPORKAN, $laporan->refresh()->status);
        }

        $this->expectException(AuthorizationException::class);
        $this->service->putuskan($data['freelancer'], $laporan, KeputusanKendala::KEMBALIKAN_DANA, self::TANGGAPAN);
    }

    // ---------------------------------------------------------------------
    // Idempotensi
    // ---------------------------------------------------------------------

    public function test_keputusan_tidak_dapat_diproses_dua_kali(): void
    {
        $data = $this->proyekDidanai();
        $laporan = $this->laporDiproses($data);
        $this->service->putuskan($this->admin, $laporan, KeputusanKendala::KEMBALIKAN_DANA, self::TANGGAPAN);
        $waktuKembali = $data['invoice']->refresh()->waktu_kembali;

        $this->actingAs($this->admin)
            ->patch(route('admin.kendala.putuskan', $laporan), $this->isianKeputusan(KeputusanKendala::LANJUTKAN_PROYEK, 'Mencoba memutuskan ulang laporan ini.'))
            ->assertSessionHasErrors(['laporan' => 'Laporan sudah diputuskan. Keputusan tidak dapat diproses dua kali.']);

        $laporan->refresh();
        $this->assertSame(KeputusanKendala::KEMBALIKAN_DANA, $laporan->keputusan);
        $this->assertSame(self::TANGGAPAN, $laporan->tanggapan_admin);
        $this->assertEquals($waktuKembali, $data['invoice']->refresh()->waktu_kembali);
        $this->assertSame(1, $this->jumlahLog('PUTUSKAN_LAPORAN_KENDALA'));
        $this->assertSame(1, $this->jumlahLog('KEMBALIKAN_DANA_ESCROW'));
    }

    public function test_proses_dua_kali_idempoten(): void
    {
        $laporan = $this->lapor($this->proyekDidanai());

        $pertama = $this->service->proses($this->admin, $laporan);
        $kedua = $this->service->proses($this->admin, $laporan);

        $this->assertFalse($pertama['sudahDiproses']);
        $this->assertTrue($kedua['sudahDiproses']);
        $this->assertSame(StatusLaporanKendala::DIPROSES, $laporan->refresh()->status);
        $this->assertSame(1, $this->jumlahLog('PROSES_LAPORAN_KENDALA'));
    }

    public function test_laporan_selesai_tidak_dapat_diproses_ulang(): void
    {
        $laporan = $this->laporDiproses($this->proyekDidanai());
        $this->service->putuskan($this->admin, $laporan, KeputusanKendala::LANJUTKAN_PROYEK, self::TANGGAPAN);

        $this->actingAs($this->admin)
            ->patch(route('admin.kendala.proses', $laporan), ['konfirmasi' => true])
            ->assertSessionHasErrors(['laporan' => 'Laporan sudah diputuskan sehingga tidak dapat diproses ulang.']);

        $this->assertSame(StatusLaporanKendala::SELESAI, $laporan->refresh()->status);
    }

    public function test_kembalikan_dana_dua_kali_tidak_diproses_ulang(): void
    {
        $data = $this->proyekDidanai();
        $this->service->putuskan($this->admin, $this->laporDiproses($data), KeputusanKendala::KEMBALIKAN_DANA, self::TANGGAPAN);

        $hasil = $this->tagihan->kembalikanDana($data['proyek']->id, $this->admin->id);

        $this->assertTrue($hasil['sudahDiproses']);
        $this->assertSame(StatusInvoice::DIKEMBALIKAN, $hasil['invoice']->status);
        $this->assertSame(1, $this->jumlahLog('KEMBALIKAN_DANA_ESCROW'));
    }

    public function test_laporan_aktif_kedua_untuk_proyek_yang_sama_ditolak(): void
    {
        $data = $this->proyekDidanai();
        $this->lapor($data);

        $this->actingAs($data['klien'])
            ->post(route('kendala.store'), $this->isianLaporan($data['proyek']->id))
            ->assertSessionHasErrors(['proyek_id' => 'Proyek ini masih memiliki laporan kendala yang belum diputuskan Admin.']);

        $this->assertSame(1, LaporanKendala::query()->count());
    }

    public function test_indeks_unik_database_menolak_laporan_aktif_kedua(): void
    {
        $laporan = LaporanKendala::factory()->create();

        $this->expectException(QueryException::class);
        LaporanKendala::factory()->diproses()->create([
            'proyek_id' => $laporan->proyek_id,
            'pelapor_id' => $laporan->pelapor_id,
        ]);
    }

    public function test_laporan_baru_boleh_setelah_laporan_sebelumnya_diputuskan_lanjutkan(): void
    {
        $data = $this->proyekDidanai();
        $this->service->putuskan($this->admin, $this->laporDiproses($data), KeputusanKendala::LANJUTKAN_PROYEK, self::TANGGAPAN);

        $baru = $this->lapor($data, KategoriKendala::KUALITAS_HASIL_KERJA);

        $this->assertSame(StatusLaporanKendala::DILAPORKAN, $baru->status);
        $this->assertSame(2, LaporanKendala::query()->where('proyek_id', $data['proyek']->id)->count());
    }

    // ---------------------------------------------------------------------
    // Antrean kasus Admin
    // ---------------------------------------------------------------------

    public function test_antrean_admin_menampilkan_dilaporkan_paling_atas_dan_fifo(): void
    {
        $selesaiLama = LaporanKendala::factory()->selesai()->create(['created_at' => now()->subDays(10)]);
        $diprosesLama = LaporanKendala::factory()->diproses()->create(['created_at' => now()->subDays(8)]);
        $dilaporkanBaru = LaporanKendala::factory()->create(['created_at' => now()->subDay()]);
        $dilaporkanLama = LaporanKendala::factory()->create(['created_at' => now()->subDays(5)]);

        $this->actingAs($this->admin)
            ->get(route('admin.kendala.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/kendala/index')
                ->where('laporan.data.0.id', $dilaporkanLama->id)
                ->where('laporan.data.1.id', $dilaporkanBaru->id)
                ->where('laporan.data.2.id', $diprosesLama->id)
                ->where('laporan.data.3.id', $selesaiLama->id)
                ->where('ringkasan', [
                    ['status' => 'Dilaporkan', 'jumlah' => 2],
                    ['status' => 'Diproses', 'jumlah' => 1],
                    ['status' => 'Selesai', 'jumlah' => 1],
                ])
                ->where('filter.status', null));
    }

    public function test_filter_status_antrean_dan_filter_tidak_dikenal_menampilkan_semua(): void
    {
        LaporanKendala::factory()->create();
        $diproses = LaporanKendala::factory()->diproses()->create();
        LaporanKendala::factory()->selesai()->create();

        $this->actingAs($this->admin)
            ->get(route('admin.kendala.index', ['status' => 'Diproses']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('filter.status', 'Diproses')
                ->has('laporan.data', 1)
                ->where('laporan.data.0.id', $diproses->id));

        $this->actingAs($this->admin)
            ->get(route('admin.kendala.index', ['status' => 'Ditolak']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('filter.status', null)
                ->has('laporan.data', 3));
    }

    // ---------------------------------------------------------------------
    // Batas data Admin (PBI-M5-02 & M5-03: isi bukti dan diskusi khusus partisipan)
    // ---------------------------------------------------------------------

    public function test_rincian_admin_hanya_memuat_jumlah_tanpa_isi_bukti_dan_diskusi(): void
    {
        $data = $this->proyekDidanai();
        $proyek = $data['proyek'];
        $milestoneSelesai = $proyek->milestones()->create([
            'judul' => 'Judul milestone rahasia',
            'bobot_nominal' => '400000.00',
            'deadline' => now()->addWeek(),
            'status' => StatusTask::DONE,
        ]);
        $proyek->milestones()->create([
            'judul' => 'Milestone kedua',
            'bobot_nominal' => '600000.00',
            'deadline' => now()->addWeeks(2),
            'status' => StatusTask::IN_PROGRESS,
        ]);
        $milestoneSelesai->submissions()->create([
            'file_path' => 'bukti-kerja/rahasia-berkas.pdf',
            'tautan' => 'https://contoh.test/tautan-rahasia',
            'catatan_freelancer' => 'Catatan bukti rahasia',
        ]);
        $milestoneSelesai->submissions()->create(['tautan' => 'https://contoh.test/bukti-kedua']);
        DiskusiProyek::create(['proyek_id' => $proyek->id, 'user_id' => $data['freelancer']->id, 'pesan' => 'Isi diskusi rahasia partisipan']);
        DiskusiProyek::create(['proyek_id' => $proyek->id, 'user_id' => $data['klien']->id, 'pesan' => 'Pesan kedua'])->delete();

        $props = $this->actingAs($this->admin)
            ->get(route('admin.kendala.show', $this->lapor($data)))
            ->assertOk()
            ->inertiaProps();

        $json = (string) json_encode($props);
        foreach (['Judul milestone rahasia', 'rahasia-berkas.pdf', 'tautan-rahasia', 'Catatan bukti rahasia', 'Isi diskusi rahasia partisipan', 'file_path'] as $rahasia) {
            $this->assertStringNotContainsString($rahasia, $json);
        }

        $this->assertSame(1, $props['tinjauan']['jumlah_diskusi']);
        $this->assertSame([
            ['urutan' => 1, 'status' => 'Done', 'jumlah_bukti' => 2],
            ['urutan' => 2, 'status' => 'In Progress', 'jumlah_bukti' => 0],
        ], $props['tinjauan']['milestone']['daftar']);
        $perStatus = collect($props['tinjauan']['milestone']['per_status'])->pluck('jumlah', 'status');
        $this->assertSame(1, $perStatus['Done']);
        $this->assertSame(1, $perStatus['In Progress']);
        $this->assertSame(0, $perStatus['To-Do']);
        $this->assertSame('Dana Ditahan', $props['tinjauan']['tagihan']['status']);
        $this->assertSame(['proses' => true, 'putuskan' => false], $props['izin']);
    }

    // ---------------------------------------------------------------------
    // Timeline transaksi (read-only dari log_aktivitas)
    // ---------------------------------------------------------------------

    public function test_timeline_memuat_peristiwa_berurutan_beserta_pelaku(): void
    {
        $data = $this->proyekDidanai();
        $laporan = $this->laporDiproses($data);
        $this->service->putuskan($this->admin, $laporan, KeputusanKendala::KEMBALIKAN_DANA, self::TANGGAPAN);

        $timeline = $this->actingAs($this->admin)
            ->get(route('admin.kendala.show', $laporan))
            ->assertOk()
            ->inertiaProps()['timeline'];

        $ringkas = array_map(fn (array $p): array => [
            $p['peristiwa'], $p['entitas'], $p['status_lama'], $p['status_baru'], $p['keputusan'], $p['pelaku'],
        ], $timeline);

        $this->assertSame([
            ['Tagihan terbit', 'Tagihan', null, 'Belum Dibayar', null, 'Klien Pelapor'],
            ['Status proyek berubah', 'Proyek', 'Menunggu Pendanaan', 'Berjalan', null, 'Sistem'],
            ['Dana disetor ke escrow', 'Tagihan', 'Belum Dibayar', 'Dana Ditahan', null, 'Klien Pelapor'],
            ['Kendala dilaporkan', 'Laporan Kendala', null, 'Dilaporkan', null, 'Klien Pelapor'],
            ['Laporan mulai diproses', 'Laporan Kendala', 'Dilaporkan', 'Diproses', null, 'Admin Kendala'],
            ['Status proyek berubah', 'Proyek', 'Berjalan', 'Dihentikan', null, 'Sistem'],
            ['Dana dikembalikan ke Klien', 'Tagihan', 'Dana Ditahan', 'Dikembalikan', null, 'Admin Kendala'],
            ['Laporan diputuskan', 'Laporan Kendala', 'Diproses', 'Selesai', 'Kembalikan Dana', 'Admin Kendala'],
        ], $ringkas);

        foreach ($timeline as $peristiwa) {
            $this->assertNotNull($peristiwa['waktu']);
        }
    }

    public function test_timeline_tidak_memuat_proyek_lain_maupun_data_audit_mentah(): void
    {
        $data = $this->proyekDidanai();
        $lain = $this->proyekDidanai('3000000.00');
        $this->lapor($lain);
        $laporan = $this->lapor($data);

        $props = $this->actingAs($this->admin)
            ->get(route('admin.kendala.show', $laporan))
            ->inertiaProps();

        $this->assertCount(4, $props['timeline']);
        $json = (string) json_encode($props['timeline']);
        $this->assertStringNotContainsString('data_lama', $json);
        $this->assertStringNotContainsString('data_baru', $json);
        $this->assertStringNotContainsString('3000000', $json);
        $this->assertStringNotContainsString(self::DESKRIPSI, $json);
    }

    // ---------------------------------------------------------------------
    // Edge case
    // ---------------------------------------------------------------------

    public function test_kembalikan_dana_untuk_proyek_tanpa_tagihan_ditolak(): void
    {
        $laporan = LaporanKendala::factory()->diproses()->create();

        $this->actingAs($this->admin)
            ->patch(route('admin.kendala.putuskan', $laporan), $this->isianKeputusan(KeputusanKendala::KEMBALIKAN_DANA))
            ->assertSessionHasErrors(['keputusan' => 'Dana hanya dapat dikembalikan bila tagihan proyek berstatus Dana Ditahan.']);

        $this->assertSame(StatusProyek::BERJALAN, $laporan->proyek->refresh()->status);
        $this->assertSame(StatusLaporanKendala::DIPROSES, $laporan->refresh()->status);
    }

    public function test_dana_yang_sudah_dilepas_tidak_dapat_dikembalikan(): void
    {
        $data = $this->proyekDidanai();
        $laporan = $this->laporDiproses($data);
        // Fixture konfirmasi selesai M5-02, lalu dana dilepas lewat service M6-04.
        $data['proyek']->update(['status' => StatusProyek::SELESAI]);
        $this->tagihan->lepasDana($data['proyek']->id);

        $this->actingAs($this->admin)
            ->patch(route('admin.kendala.putuskan', $laporan), $this->isianKeputusan(KeputusanKendala::KEMBALIKAN_DANA))
            ->assertSessionHasErrors('laporan');

        try {
            $this->tagihan->kembalikanDana($data['proyek']->id, $this->admin->id);
            $this->fail('Tagihan Dilepas seharusnya tidak dapat dikembalikan.');
        } catch (ValidationException $e) {
            $this->assertSame(['Dana tagihan berstatus Dilepas tidak dapat dikembalikan.'], $e->errors()['tagihan']);
        }

        $this->assertSame(StatusInvoice::DILEPAS, $data['invoice']->refresh()->status);
        $this->assertNull($data['invoice']->waktu_kembali);
        $this->assertSame(StatusLaporanKendala::DIPROSES, $laporan->refresh()->status);
    }

    public function test_kembalikan_dana_menolak_proyek_yang_belum_dihentikan(): void
    {
        $data = $this->proyekDidanai();

        $this->expectException(ValidationException::class);
        $this->tagihan->kembalikanDana($data['proyek']->id, $this->admin->id);
    }

    public function test_kegagalan_pengembalian_dana_merollback_penghentian_proyek(): void
    {
        $data = $this->proyekDidanai();
        $laporan = $this->laporDiproses($data);

        $this->partialMock(TagihanEscrowService::class, function ($mock): void {
            $mock->shouldReceive('kembalikanDana')->once()->andThrow(new RuntimeException('Gagal simulasi refund'));
        });

        try {
            app(LaporanKendalaService::class)->putuskan($this->admin, $laporan, KeputusanKendala::KEMBALIKAN_DANA, self::TANGGAPAN);
            $this->fail('Kegagalan refund seharusnya diteruskan.');
        } catch (RuntimeException $e) {
            $this->assertSame('Gagal simulasi refund', $e->getMessage());
        }

        $this->assertSame(StatusProyek::BERJALAN, $data['proyek']->refresh()->status);
        $this->assertSame(StatusInvoice::DANA_DITAHAN, $data['invoice']->refresh()->status);
        $this->assertSame(StatusLaporanKendala::DIPROSES, $laporan->refresh()->status);
        $this->assertNull($laporan->keputusan);
        $this->assertSame(0, $this->jumlahLog('PUTUSKAN_LAPORAN_KENDALA'));
        $this->assertSame(
            0,
            LogAktivitas::query()
                ->where('aksi', 'TRANSISI_STATUS_PROYEK')
                ->where('data_baru->status', 'Dihentikan')
                ->count()
        );
    }
}
