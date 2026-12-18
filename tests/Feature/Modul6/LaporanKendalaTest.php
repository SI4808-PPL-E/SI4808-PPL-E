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
use App\Modules\Pembayaran\Enums\TipeMutasi;
use App\Modules\Pembayaran\Models\Dompet;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Pembayaran\Models\MutasiDompet;
use App\Modules\Pembayaran\Services\DompetService;
use App\Modules\Pembayaran\Services\TagihanEscrowService;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Enums\StatusTask;
use App\Modules\Proyek\Models\DiskusiProyek;
use App\Modules\Proyek\Models\Milestone;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Models\Submission;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\LogAktivitas;
use Database\Seeders\PengaturanSistemSeeder;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Database\Events\QueryExecuted;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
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
        Storage::fake('local');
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

    /**
     * Milestone dengan satu bukti berkas (disk privat palsu) dan satu bukti tautan non-HTTP(S).
     *
     * @param  array{proyek: Proyek}  $data
     * @return array{milestone: Milestone, berkas: Submission, tautan: Submission, path: string}
     */
    private function buktiKerja(array $data, string $judul = 'Desain halaman utama'): array
    {
        $milestone = $data['proyek']->milestones()->create([
            'judul' => $judul,
            'bobot_nominal' => '400000.00',
            'deadline' => now()->addWeek(),
            'status' => StatusTask::DONE,
        ]);

        $path = 'bukti-kerja/'.$data['proyek']->id.'/hasil-asli-rahasia.pdf';
        Storage::disk('local')->put($path, '%PDF-1.4 isi bukti kerja');

        $berkas = $milestone->submissions()->create([
            'file_path' => $path,
            'tautan' => 'https://contoh.test/hasil-desain',
            'catatan_freelancer' => 'Catatan bukti dari Freelancer',
            'umpan_balik_klien' => 'Umpan balik dari Klien',
        ]);
        $tautan = $milestone->submissions()->create(['tautan' => 'javascript:alert(1)']);

        return ['milestone' => $milestone, 'berkas' => $berkas, 'tautan' => $tautan, 'path' => $path];
    }

    private function urlUnduh(LaporanKendala $laporan, Submission $bukti): string
    {
        return route('admin.kendala.bukti.unduh', ['laporan' => $laporan->id, 'bukti' => $bukti->id]);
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

    public function test_rincian_tagihan_menandai_kendala_aktif_sampai_diputuskan(): void
    {
        $data = $this->proyekDidanai();
        $this->lapor($this->proyekDidanai()); // laporan proyek lain tidak boleh ikut terhitung

        $this->assertKendalaAktifDiTagihan($data, false);

        $laporan = $this->lapor($data);
        $this->assertKendalaAktifDiTagihan($data, true);

        $this->service->proses($this->admin, $laporan);
        $this->assertKendalaAktifDiTagihan($data, true);

        $this->service->putuskan($this->admin, $laporan->refresh(), KeputusanKendala::LANJUTKAN_PROYEK, self::TANGGAPAN);
        $this->assertKendalaAktifDiTagihan($data, false);
    }

    /**
     * Klien dan Freelancer melihat penanda yang sama; dana tetap ditahan selama peninjauan.
     *
     * @param  array{klien: User, freelancer: User, invoice: Invoice}  $data
     */
    private function assertKendalaAktifDiTagihan(array $data, bool $aktif): void
    {
        foreach ([$data['klien'], $data['freelancer']] as $user) {
            $this->actingAs($user)
                ->get(route('tagihan.show', $data['invoice']))
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->where('tagihan.status', 'Dana Ditahan')
                    ->where('tagihan.kendala_aktif', $aktif));
        }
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
        $bukti = $this->buktiKerja($data)['berkas'];

        foreach ([$data['klien'], $data['freelancer']] as $user) {
            $this->actingAs($user)->get(route('admin.kendala.index'))->assertForbidden();
            $this->actingAs($user)->get(route('admin.kendala.show', $laporan))->assertForbidden();
            $this->actingAs($user)->get($this->urlUnduh($laporan, $bukti))->assertForbidden();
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
        $data = $this->proyekDidanai();
        $laporan = $this->lapor($data);
        $bukti = $this->buktiKerja($data)['berkas'];

        $this->get(route('kendala.index'))->assertRedirect(route('login'));
        $this->get(route('admin.kendala.show', $laporan))->assertRedirect(route('login'));
        $this->get($this->urlUnduh($laporan, $bukti))->assertRedirect(route('login'));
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
    // Kontrak UC-32 (ACC PM 13 Des): Admin membaca bukti & diskusi kasus, read-only
    // ---------------------------------------------------------------------

    public function test_rincian_admin_memuat_isi_bukti_dan_diskusi_tanpa_file_path(): void
    {
        $data = $this->proyekDidanai();
        $proyek = $data['proyek'];
        $bukti = $this->buktiKerja($data);
        $proyek->milestones()->create([
            'judul' => 'Milestone kedua',
            'bobot_nominal' => '600000.00',
            'deadline' => now()->addWeeks(2),
            'status' => StatusTask::IN_PROGRESS,
        ]);
        $pesan = DiskusiProyek::create(['proyek_id' => $proyek->id, 'user_id' => $data['freelancer']->id, 'pesan' => 'Isi diskusi partisipan']);
        DiskusiProyek::create(['proyek_id' => $proyek->id, 'user_id' => $data['klien']->id, 'parent_id' => $pesan->id, 'pesan' => 'Balasan dari Klien']);
        DiskusiProyek::create(['proyek_id' => $proyek->id, 'user_id' => $data['klien']->id, 'pesan' => 'Pesan yang sudah dihapus'])->delete();
        $laporan = $this->lapor($data);

        $props = $this->actingAs($this->admin)
            ->get(route('admin.kendala.show', $laporan))
            ->assertOk()
            ->inertiaProps();

        $json = (string) json_encode($props, JSON_UNESCAPED_SLASHES);
        foreach (['Desain halaman utama', 'Catatan bukti dari Freelancer', 'Umpan balik dari Klien', 'https://contoh.test/hasil-desain', 'Isi diskusi partisipan', 'Balasan dari Klien'] as $isi) {
            $this->assertStringContainsString($isi, $json);
        }
        foreach (['file_path', $bukti['path'], 'hasil-asli-rahasia', '/storage/', 'javascript:', 'Pesan yang sudah dihapus'] as $terlarang) {
            $this->assertStringNotContainsString($terlarang, $json);
        }

        $daftar = $props['tinjauan']['milestone']['daftar'];
        $this->assertSame(['Desain halaman utama', 'Milestone kedua'], array_column($daftar, 'judul'));
        $this->assertSame([2, 0], array_column($daftar, 'jumlah_bukti'));

        $perBukti = collect($daftar[0]['bukti'])->keyBy('id');
        $this->assertSame([
            'id' => $bukti['berkas']->id,
            'catatan_freelancer' => 'Catatan bukti dari Freelancer',
            'umpan_balik_klien' => 'Umpan balik dari Klien',
            'tautan' => 'https://contoh.test/hasil-desain',
            'dikirim_pada' => $bukti['berkas']->created_at?->toISOString(),
            'nama_unduhan' => 'bukti-kerja-'.$bukti['berkas']->id.'.pdf',
            'unduh_url' => $this->urlUnduh($laporan, $bukti['berkas']),
        ], $perBukti[$bukti['berkas']->id]);
        $this->assertNull($perBukti[$bukti['tautan']->id]['tautan']);
        $this->assertNull($perBukti[$bukti['tautan']->id]['unduh_url']);

        $diskusi = $props['tinjauan']['diskusi'];
        $this->assertCount(2, $diskusi);
        $this->assertSame('Isi diskusi partisipan', $diskusi[0]['pesan']);
        $this->assertSame('Balasan dari Klien', $diskusi[0]['balasan'][0]['pesan']);
        $this->assertTrue($diskusi[1]['is_deleted']);
        $this->assertArrayNotHasKey('pesan', $diskusi[1]);

        $perStatus = collect($props['tinjauan']['milestone']['per_status'])->pluck('jumlah', 'status');
        $this->assertSame(1, $perStatus['Done']);
        $this->assertSame(1, $perStatus['In Progress']);
        $this->assertSame(0, $perStatus['To-Do']);
        $this->assertSame('Dana Ditahan', $props['tinjauan']['tagihan']['status']);
        $this->assertSame(['proses' => true, 'putuskan' => false], $props['izin']);
    }

    public function test_admin_mengunduh_bukti_kasus_dengan_header_aman(): void
    {
        $data = $this->proyekDidanai();
        $bukti = $this->buktiKerja($data)['berkas'];
        $laporan = $this->lapor($data);

        $respons = $this->actingAs($this->admin)->get($this->urlUnduh($laporan, $bukti));

        $respons->assertOk()
            ->assertDownload('bukti-kerja-'.$bukti->id.'.pdf')
            ->assertHeader('X-Content-Type-Options', 'nosniff');
        $cacheControl = (string) $respons->headers->get('Cache-Control');
        $this->assertStringContainsString('private', $cacheControl);
        $this->assertStringContainsString('no-store', $cacheControl);
        $this->assertSame('%PDF-1.4 isi bukti kerja', $respons->streamedContent());
    }

    public function test_unduh_bukti_proyek_lain_atau_berkas_tidak_ada_menghasilkan_404(): void
    {
        $data = $this->proyekDidanai();
        $bukti = $this->buktiKerja($data);
        $laporan = $this->lapor($data);
        $buktiLain = $this->buktiKerja($this->proyekDidanai('2000000.00'), 'Milestone proyek lain')['berkas'];

        $this->actingAs($this->admin)->get($this->urlUnduh($laporan, $buktiLain))->assertNotFound();
        $this->actingAs($this->admin)->get($this->urlUnduh($laporan, $bukti['tautan']))->assertNotFound();
        $this->actingAs($this->admin)
            ->get(route('admin.kendala.bukti.unduh', ['laporan' => $laporan->id, 'bukti' => 999999]))
            ->assertNotFound();

        Storage::disk('local')->delete($bukti['path']);
        $this->actingAs($this->admin)->get($this->urlUnduh($laporan, $bukti['berkas']))->assertNotFound();
    }

    public function test_laporan_selesai_tetap_dapat_dibaca_tetapi_keputusan_tidak_dapat_diubah(): void
    {
        $data = $this->proyekDidanai();
        $bukti = $this->buktiKerja($data)['berkas'];
        $laporan = $this->laporDiproses($data);
        $this->service->putuskan($this->admin, $laporan, KeputusanKendala::LANJUTKAN_PROYEK, self::TANGGAPAN);

        $this->actingAs($this->admin)
            ->get(route('admin.kendala.show', $laporan))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('laporan.status', 'Selesai')
                // Bukti terbaru lebih dulu: indeks 1 adalah bukti berkas.
                ->where('tinjauan.milestone.daftar.0.bukti.1.catatan_freelancer', 'Catatan bukti dari Freelancer')
                ->where('izin', ['proses' => false, 'putuskan' => false]));
        $this->actingAs($this->admin)->get($this->urlUnduh($laporan, $bukti))->assertOk();

        $this->actingAs($this->admin)
            ->patch(route('admin.kendala.proses', $laporan), ['konfirmasi' => true])
            ->assertSessionHasErrors('laporan');
        $this->actingAs($this->admin)
            ->patch(route('admin.kendala.putuskan', $laporan), $this->isianKeputusan(KeputusanKendala::KEMBALIKAN_DANA))
            ->assertSessionHasErrors(['laporan' => 'Laporan sudah diputuskan. Keputusan tidak dapat diproses dua kali.']);

        $laporan->refresh();
        $this->assertSame(StatusLaporanKendala::SELESAI, $laporan->status);
        $this->assertSame(KeputusanKendala::LANJUTKAN_PROYEK, $laporan->keputusan);
        $this->assertSame(StatusProyek::BERJALAN, $data['proyek']->refresh()->status);
        $this->assertSame(StatusInvoice::DANA_DITAHAN, $data['invoice']->refresh()->status);
    }

    public function test_admin_tetap_ditolak_di_workspace_dan_endpoint_tulis_m5(): void
    {
        $data = $this->proyekDidanai();
        $proyek = $data['proyek'];
        $bukti = $this->buktiKerja($data);
        $milestone = $bukti['milestone'];
        $pesan = DiskusiProyek::create(['proyek_id' => $proyek->id, 'user_id' => $data['freelancer']->id, 'pesan' => 'Isi diskusi partisipan']);
        $this->lapor($data);

        // Workspace M5 tetap tanpa isi bukti dan diskusi untuk Admin (ProyekPolicy::view tidak diubah).
        $this->actingAs($this->admin)
            ->get(route('proyek.show', $proyek))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('can.lihat_bukti', false)
                ->where('proyek.milestones.0.bukti', [])
                ->where('diskusi.data', [])
                ->where('diskusi.can.kirim', false));

        $this->actingAs($this->admin)->get(route('proyek.bukti.download', [$proyek, $milestone, $bukti['berkas']]))->assertForbidden();
        $this->actingAs($this->admin)->post(route('proyek.bukti.store', [$proyek, $milestone]), ['tautan' => 'https://contoh.test/admin'])->assertForbidden();
        $this->actingAs($this->admin)
            ->post(route('proyek.bukti.perbaikan', [$proyek, $milestone, $bukti['tautan']]), ['umpan_balik_klien' => 'Perbaikan dari Admin'])
            ->assertForbidden();
        $this->actingAs($this->admin)->post(route('proyek.diskusi.kirim', $proyek), ['pesan' => 'Pesan Admin'])->assertForbidden();
        $this->actingAs($this->admin)->post(route('proyek.diskusi.balas', [$proyek, $pesan]), ['pesan' => 'Balasan Admin'])->assertForbidden();
        $this->actingAs($this->admin)->patch(route('proyek.diskusi.sunting', [$proyek, $pesan]), ['pesan' => 'Sunting Admin'])->assertForbidden();
        $this->actingAs($this->admin)->delete(route('proyek.diskusi.hapus', [$proyek, $pesan]))->assertForbidden();
        $this->actingAs($this->admin)
            ->post(route('proyek.milestone.store', $proyek), ['judul' => 'Milestone Admin', 'bobot_nominal' => '1000', 'deadline' => now()->addWeek()->toDateString()])
            ->assertForbidden();

        $this->assertSame(2, Submission::query()->count());
        $this->assertSame(1, DiskusiProyek::query()->count());
        $this->assertSame('Isi diskusi partisipan', $pesan->refresh()->pesan);
        $this->assertSame(1, Milestone::query()->where('proyek_id', $proyek->id)->count());
        $this->assertNull($bukti['tautan']->refresh()->umpan_balik_klien);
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

    // ---------------------------------------------------------------------
    // Revisi: keputusan Bagi Dana
    // Harga 1.000.000,00, biaya Klien & Freelancer 5% -> total escrow 1.050.000,00.
    // ---------------------------------------------------------------------

    /**
     * Satu dari tiga milestone Done, bobot dengan sen agar pembulatan teruji.
     */
    private const SATU_DARI_TIGA_DONE = [
        ['333333.33', StatusTask::DONE],
        ['333333.33', StatusTask::IN_PROGRESS],
        ['333333.34', StatusTask::TODO],
    ];

    /**
     * Proyek didanai dengan milestone yang diberikan dan laporan berstatus Diproses.
     *
     * @param  list<array{0: string, 1: StatusTask}>  $milestone
     * @return array{proyek: Proyek, klien: User, freelancer: User, invoice: Invoice, laporan: LaporanKendala}
     */
    private function kasusBagiDana(array $milestone = self::SATU_DARI_TIGA_DONE): array
    {
        $data = $this->proyekDidanai();

        foreach ($milestone as $indeks => [$bobot, $status]) {
            $data['proyek']->milestones()->create([
                'judul' => 'Milestone '.($indeks + 1),
                'bobot_nominal' => $bobot,
                'deadline' => now()->addWeek(),
                'status' => $status,
            ]);
        }

        return $data + ['laporan' => $this->laporDiproses($data)];
    }

    /**
     * @param  array{proyek: Proyek, invoice: Invoice, laporan: LaporanKendala}  $data
     */
    private function assertBelumDibagi(array $data): void
    {
        $this->assertSame(StatusLaporanKendala::DIPROSES, $data['laporan']->refresh()->status);
        $this->assertNull($data['laporan']->keputusan);
        $this->assertNull($data['laporan']->bagi_porsi_freelancer);
        $this->assertSame(StatusProyek::BERJALAN, $data['proyek']->refresh()->status);
        $this->assertSame(StatusInvoice::DANA_DITAHAN, $data['invoice']->refresh()->status);
        $this->assertNull($data['invoice']->waktu_kembali);
        $this->assertSame(0, MutasiDompet::query()->count());
        $this->assertSame(0, $this->jumlahLog('BAGI_DANA_ESCROW'));
    }

    /**
     * Dompet + biaya Freelancer + biaya Klien ditahan + refund Klien, dari nilai tersimpan.
     */
    private function jumlahBagiDana(Dompet $dompet, LaporanKendala $laporan): string
    {
        return array_reduce(
            [$laporan->bagi_biaya_freelancer, $laporan->bagi_biaya_klien, $laporan->bagi_porsi_klien],
            fn (string $jumlah, string $nilai): string => bcadd($jumlah, $nilai, 2),
            $dompet->saldo
        );
    }

    public function test_bagi_dana_membagi_escrow_sesuai_milestone_done_sampai_sen(): void
    {
        $data = $this->kasusBagiDana();
        $laporan = $data['laporan'];
        $milestoneDone = $data['proyek']->milestones()->where('status', StatusTask::DONE)->sole();

        $this->actingAs($this->admin)
            ->patch(route('admin.kendala.putuskan', $laporan), $this->isianKeputusan(KeputusanKendala::BAGI_DANA))
            ->assertRedirect(route('admin.kendala.show', $laporan))
            ->assertSessionHasNoErrors()
            ->assertSessionHas('success');

        // Laporan Selesai beserta snapshot rincian pembagian.
        $laporan->refresh();
        $this->assertSame(StatusLaporanKendala::SELESAI, $laporan->status);
        $this->assertSame(KeputusanKendala::BAGI_DANA, $laporan->keputusan);
        $this->assertSame(self::TANGGAPAN, $laporan->tanggapan_admin);
        $this->assertSame('333333.33', $laporan->bagi_porsi_freelancer);
        $this->assertSame('16666.67', $laporan->bagi_biaya_freelancer);
        // Biaya Klien 5% atas porsi selesai ditahan platform; refund = 1.050.000 - 333.333,33 - 16.666,67.
        $this->assertSame('16666.67', $laporan->bagi_biaya_klien);
        $this->assertSame('700000.00', $laporan->bagi_porsi_klien);
        $this->assertSame(
            [['id' => $milestoneDone->id, 'judul' => 'Milestone 1', 'bobot_nominal' => '333333.33']],
            $laporan->bagi_milestone
        );

        // Tagihan Dibagi (refund Klien tercatat di waktu_kembali), proyek Dihentikan.
        $invoice = $data['invoice']->refresh();
        $this->assertSame(StatusInvoice::DIBAGI, $invoice->status);
        $this->assertNotNull($invoice->waktu_kembali);
        $this->assertNull($invoice->waktu_lepas);
        $this->assertSame(StatusProyek::DIHENTIKAN, $data['proyek']->refresh()->status);

        // Dompet Freelancer: porsi 333.333,33 - biaya 5% (16.666,67) = 316.666,66.
        $dompet = Dompet::query()->where('freelancer_profile_id', $data['proyek']->freelancer_profile_id)->sole();
        $this->assertSame('316666.66', $dompet->saldo);
        $mutasi = MutasiDompet::query()->sole();
        $this->assertSame($dompet->id, $mutasi->dompet_id);
        $this->assertSame(TipeMutasi::KREDIT, $mutasi->tipe);
        $this->assertSame('316666.66', $mutasi->nominal);
        $this->assertSame('316666.66', $mutasi->saldo_sesudah);
        $this->assertSame($invoice->id, $mutasi->invoice_id);

        // Dompet + biaya Freelancer + biaya Klien ditahan + refund Klien = total escrow, tanpa selisih sen.
        $this->assertSame('1050000.00', $invoice->total);
        $this->assertSame($invoice->total, $this->jumlahBagiDana($dompet, $laporan));

        $logBagi = LogAktivitas::query()->where('aksi', 'BAGI_DANA_ESCROW')->sole();
        $this->assertSame($this->admin->id, $logBagi->user_id);
        $this->assertSame('Dana Ditahan', $logBagi->data_lama['status']);
        $this->assertSame('Dibagi', $logBagi->data_baru['status']);
        $this->assertSame('316666.66', $logBagi->data_baru['bagi_dana']['diterima_freelancer']);
        $this->assertSame('16666.67', $logBagi->data_baru['bagi_dana']['biaya_klien_ditahan']);
        $this->assertSame('700000.00', $logBagi->data_baru['bagi_dana']['porsi_klien']);
        $this->assertSame(TagihanEscrowService::KEBIJAKAN_BIAYA_KLIEN, $logBagi->data_baru['kebijakan_biaya_klien']);
        $this->assertSame($mutasi->id, $logBagi->data_baru['mutasi_id']);

        $logPutus = LogAktivitas::query()->where('aksi', 'PUTUSKAN_LAPORAN_KENDALA')->sole();
        $this->assertSame('Bagi Dana', $logPutus->data_baru['keputusan']);
        $this->assertSame('333333.33', $logPutus->data_baru['bagi_porsi_freelancer']);
        $this->assertSame('16666.67', $logPutus->data_baru['bagi_biaya_klien']);
        $this->assertSame('700000.00', $logPutus->data_baru['bagi_porsi_klien']);
        $this->assertSame(TagihanEscrowService::KEBIJAKAN_BIAYA_KLIEN, $logPutus->data_baru['kebijakan_biaya_klien']);
        $this->assertNull($logPutus->data_lama['bagi_porsi_freelancer']);
        $this->assertNull($logPutus->data_lama['bagi_biaya_klien']);
    }

    /**
     * Isi audit diambil dari event model karena jsonb PostgreSQL tidak mempertahankan urutan kunci.
     */
    public function test_data_audit_laporan_lengkap_dengan_kunci_urutan_dan_format_tetap(): void
    {
        $audit = [];
        LogAktivitas::created(function (LogAktivitas $log) use (&$audit): void {
            $audit[$log->aksi] = [$log->data_lama, $log->data_baru];
        });

        $data = $this->kasusBagiDana();
        $milestoneDone = $data['proyek']->milestones()->where('status', StatusTask::DONE)->sole();
        $this->service->putuskan($this->admin, $data['laporan'], KeputusanKendala::BAGI_DANA, self::TANGGAPAN);

        $dilaporkan = [
            'proyek_id' => $data['proyek']->id,
            'pelapor_id' => $data['klien']->id,
            'kategori' => KategoriKendala::KETERLAMBATAN_PENGERJAAN->value,
            'deskripsi' => self::DESKRIPSI,
            'status' => 'Dilaporkan',
            'keputusan' => null,
            'tanggapan_admin' => null,
            'bagi_porsi_freelancer' => null,
            'bagi_biaya_freelancer' => null,
            'bagi_biaya_klien' => null,
            'bagi_porsi_klien' => null,
            'bagi_milestone' => null,
        ];
        $diproses = array_replace($dilaporkan, ['status' => 'Diproses']);

        $this->assertSame([null, $dilaporkan], $audit['BUAT_LAPORAN_KENDALA']);
        $this->assertSame([$dilaporkan, $diproses], $audit['PROSES_LAPORAN_KENDALA']);
        $this->assertSame([$diproses, array_replace($diproses, [
            'status' => 'Selesai',
            'keputusan' => 'Bagi Dana',
            'tanggapan_admin' => self::TANGGAPAN,
            'bagi_porsi_freelancer' => '333333.33',
            'bagi_biaya_freelancer' => '16666.67',
            'bagi_biaya_klien' => '16666.67',
            'bagi_porsi_klien' => '700000.00',
            'bagi_milestone' => [['id' => $milestoneDone->id, 'judul' => 'Milestone 1', 'bobot_nominal' => '333333.33']],
        ]) + ['kebijakan_biaya_klien' => TagihanEscrowService::KEBIJAKAN_BIAYA_KLIEN]], $audit['PUTUSKAN_LAPORAN_KENDALA']);
    }

    public function test_bagi_dana_biaya_klien_atas_bagian_selesai_ditahan_platform(): void
    {
        // Contoh acuan ACC Galih: harga 1.000.000, total 1.050.000, milestone Done 300.000.
        $data = $this->kasusBagiDana([['300000.00', StatusTask::DONE], ['700000.00', StatusTask::TODO]]);

        $this->service->putuskan($this->admin, $data['laporan'], KeputusanKendala::BAGI_DANA, self::TANGGAPAN);

        $laporan = $data['laporan']->refresh();
        $dompet = Dompet::query()->sole();
        $this->assertSame('300000.00', $laporan->bagi_porsi_freelancer);
        $this->assertSame('285000.00', $dompet->saldo);
        $this->assertSame('15000.00', $laporan->bagi_biaya_freelancer);
        $this->assertSame('15000.00', $laporan->bagi_biaya_klien);
        $this->assertSame('735000.00', $laporan->bagi_porsi_klien);

        // Pembeda kebijakan: 750.000 = seluruh biaya Klien direfund (kebijakan lama),
        // 700.000 = seluruh biaya Klien (50.000) ditahan.
        $this->assertNotSame('750000.00', $laporan->bagi_porsi_klien);
        $this->assertNotSame('700000.00', $laporan->bagi_porsi_klien);

        // Pendapatan platform = biaya Freelancer + biaya Klien ditahan.
        $this->assertSame('30000.00', bcadd($laporan->bagi_biaya_freelancer, $laporan->bagi_biaya_klien, 2));
        $this->assertSame($data['invoice']->refresh()->total, $this->jumlahBagiDana($dompet, $laporan));

        $logBagi = LogAktivitas::query()->where('aksi', 'BAGI_DANA_ESCROW')->sole();
        $this->assertSame('15000.00', $logBagi->data_baru['bagi_dana']['biaya_klien_ditahan']);
        $this->assertSame('735000.00', $logBagi->data_baru['bagi_dana']['porsi_klien']);
        $this->assertSame('15000.00', LogAktivitas::query()->where('aksi', 'PUTUSKAN_LAPORAN_KENDALA')->sole()->data_baru['bagi_biaya_klien']);
    }

    public function test_bagi_dana_tanpa_milestone_done_ditolak_dan_diarahkan_ke_kembalikan_dana(): void
    {
        $data = $this->kasusBagiDana([['500000.00', StatusTask::IN_REVIEW], ['500000.00', StatusTask::TODO]]);

        $this->actingAs($this->admin)
            ->patch(route('admin.kendala.putuskan', $data['laporan']), $this->isianKeputusan(KeputusanKendala::BAGI_DANA))
            ->assertSessionHasErrors('keputusan');

        $this->assertStringContainsString('Kembalikan Dana', session('errors')->first('keputusan'));
        $this->assertBelumDibagi($data);
    }

    public function test_bagi_dana_porsi_penuh_ditolak_dan_diarahkan_ke_lanjutkan_proyek(): void
    {
        $data = $this->kasusBagiDana([['600000.00', StatusTask::DONE], ['400000.00', StatusTask::DONE]]);

        $this->actingAs($this->admin)
            ->patch(route('admin.kendala.putuskan', $data['laporan']), $this->isianKeputusan(KeputusanKendala::BAGI_DANA))
            ->assertSessionHasErrors('keputusan');

        $this->assertStringContainsString('Lanjutkan Proyek', session('errors')->first('keputusan'));
        $this->assertBelumDibagi($data);
    }

    public function test_bagi_dana_semua_milestone_done_dengan_anggaran_belum_teralokasi_diizinkan(): void
    {
        // Bobot teralokasi 600.000 dari harga 1.000.000: sisa anggaran kembali ke Klien,
        // biaya Klien atas 600.000 (30.000) ditahan platform.
        $data = $this->kasusBagiDana([['600000.00', StatusTask::DONE]]);

        $this->service->putuskan($this->admin, $data['laporan'], KeputusanKendala::BAGI_DANA, self::TANGGAPAN);

        $laporan = $data['laporan']->refresh();
        $dompet = Dompet::query()->sole();
        $this->assertSame('600000.00', $laporan->bagi_porsi_freelancer);
        $this->assertSame('30000.00', $laporan->bagi_biaya_freelancer);
        $this->assertSame('30000.00', $laporan->bagi_biaya_klien);
        $this->assertSame('420000.00', $laporan->bagi_porsi_klien);
        $this->assertSame('570000.00', $dompet->saldo);
        $this->assertSame('1050000.00', $this->jumlahBagiDana($dompet, $laporan));
    }

    public function test_bagi_dana_kedua_kali_ditolak_tanpa_mutasi_dobel(): void
    {
        $data = $this->kasusBagiDana();
        $this->service->putuskan($this->admin, $data['laporan'], KeputusanKendala::BAGI_DANA, self::TANGGAPAN);

        $this->actingAs($this->admin)
            ->patch(route('admin.kendala.putuskan', $data['laporan']), $this->isianKeputusan(KeputusanKendala::BAGI_DANA))
            ->assertSessionHasErrors('laporan');

        try {
            $this->tagihan->bagiDana($data['proyek']->id, '333333.33', $this->admin->id);
            $this->fail('Pembagian ulang tagihan Dibagi seharusnya ditolak.');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('tagihan', $e->errors());
        }

        $this->assertSame(1, MutasiDompet::query()->count());
        $this->assertSame('316666.66', Dompet::query()->sole()->saldo);
        $this->assertSame(1, $this->jumlahLog('BAGI_DANA_ESCROW'));
        $this->assertSame(1, $this->jumlahLog('PUTUSKAN_LAPORAN_KENDALA'));
        $this->assertSame(StatusInvoice::DIBAGI, $data['invoice']->refresh()->status);
    }

    public function test_non_admin_tidak_dapat_memutuskan_bagi_dana(): void
    {
        $data = $this->kasusBagiDana();

        foreach ([$data['klien'], $data['freelancer']] as $user) {
            $this->actingAs($user)
                ->patch(route('admin.kendala.putuskan', $data['laporan']), $this->isianKeputusan(KeputusanKendala::BAGI_DANA))
                ->assertForbidden();

            try {
                $this->service->putuskan($user, $data['laporan'], KeputusanKendala::BAGI_DANA, self::TANGGAPAN);
                $this->fail('Service seharusnya menolak non-Admin.');
            } catch (AuthorizationException) {
                // Diharapkan.
            }
        }

        $this->assertBelumDibagi($data);
    }

    public function test_kegagalan_kredit_dompet_merollback_seluruh_bagi_dana(): void
    {
        $data = $this->kasusBagiDana();

        $this->partialMock(DompetService::class, function ($mock): void {
            $mock->shouldReceive('kredit')->once()->andThrow(new RuntimeException('Gagal simulasi kredit'));
        });

        try {
            app(LaporanKendalaService::class)->putuskan($this->admin, $data['laporan'], KeputusanKendala::BAGI_DANA, self::TANGGAPAN);
            $this->fail('Kegagalan kredit dompet seharusnya diteruskan.');
        } catch (RuntimeException $e) {
            $this->assertSame('Gagal simulasi kredit', $e->getMessage());
        }

        $this->assertBelumDibagi($data);
        $this->assertSame(0, $this->jumlahLog('PUTUSKAN_LAPORAN_KENDALA'));
        $this->assertSame(0, Dompet::query()->where('saldo', '>', 0)->count());
    }

    public function test_pratinjau_bagi_dana_di_halaman_admin(): void
    {
        $data = $this->kasusBagiDana();

        $this->actingAs($this->admin)
            ->get(route('admin.kendala.show', $data['laporan']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('opsiKeputusan', ['Kembalikan Dana', 'Lanjutkan Proyek', 'Bagi Dana'])
                ->where('pratinjauBagiDana.porsi_freelancer', '333333.33')
                ->where('pratinjauBagiDana.biaya_freelancer', '16666.67')
                ->where('pratinjauBagiDana.diterima_freelancer', '316666.66')
                ->where('pratinjauBagiDana.biaya_klien_ditahan', '16666.67')
                ->where('pratinjauBagiDana.porsi_klien', '700000.00')
                ->where('pratinjauBagiDana.total', '1050000.00')
                ->has('pratinjauBagiDana.milestone', 1)
                ->where('pratinjauBagiDana.alasan_tolak', null)
                ->where('laporan.bagi_dana', null));

        // Pratinjau tidak mengubah data apa pun.
        $this->assertBelumDibagi($data);

        $tanpaDone = $this->kasusBagiDana([['500000.00', StatusTask::TODO]]);
        $this->actingAs($this->admin)
            ->get(route('admin.kendala.show', $tanpaDone['laporan']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('pratinjauBagiDana.porsi_freelancer', '0.00')
                ->where('pratinjauBagiDana.alasan_tolak', fn ($alasan) => str_contains((string) $alasan, 'Kembalikan Dana')));

        $dilaporkan = $this->lapor($this->proyekDidanai());
        $this->actingAs($this->admin)
            ->get(route('admin.kendala.show', $dilaporkan))
            ->assertInertia(fn (Assert $page) => $page->where('pratinjauBagiDana', null));

        $this->service->putuskan($this->admin, $data['laporan'], KeputusanKendala::BAGI_DANA, self::TANGGAPAN);
        $this->actingAs($this->admin)
            ->get(route('admin.kendala.show', $data['laporan']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('pratinjauBagiDana', null)
                ->where('laporan.bagi_dana.diterima_freelancer', '316666.66')
                ->where('laporan.bagi_dana.biaya_klien_ditahan', '16666.67')
                ->where('laporan.bagi_dana.porsi_klien', '700000.00')
                ->where('laporan.bagi_dana.total', '1050000.00')
                ->where('timeline', fn ($timeline) => collect($timeline)->contains('peristiwa', 'Dana dibagi ke Freelancer dan Klien')));
    }

    public function test_hasil_bagi_dana_tampil_di_laporan_tagihan_escrow_dan_dompet(): void
    {
        $data = $this->kasusBagiDana();
        $this->service->putuskan($this->admin, $data['laporan'], KeputusanKendala::BAGI_DANA, self::TANGGAPAN);

        foreach ([$data['klien'], $data['freelancer']] as $user) {
            $this->actingAs($user)
                ->get(route('kendala.show', $data['laporan']))
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->where('laporan.keputusan', 'Bagi Dana')
                    ->where('laporan.bagi_dana.porsi_freelancer', '333333.33')
                    ->where('laporan.bagi_dana.diterima_freelancer', '316666.66')
                    ->where('laporan.bagi_dana.biaya_klien_ditahan', '16666.67')
                    ->where('laporan.bagi_dana.porsi_klien', '700000.00')
                    ->where('laporan.bagi_dana.total', '1050000.00')
                    ->has('laporan.bagi_dana.milestone', 1));

            $this->actingAs($user)
                ->get(route('tagihan.show', $data['invoice']))
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->where('tagihan.status', 'Dibagi')
                    ->where('tagihan.bagi_dana.laporan_id', $data['laporan']->id)
                    ->where('tagihan.bagi_dana.biaya_klien_ditahan', '16666.67')
                    ->where('tagihan.bagi_dana.porsi_klien', '700000.00')
                    ->where('tagihan.bagi_dana.total', '1050000.00')
                    ->where('izin.arsip', false));
        }

        $this->actingAs($data['freelancer'])
            ->get(route('dompet.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('ringkasan.saldo', '316666.66')
                ->where('mutasi.data.0.status_tagihan', 'Dibagi')
                ->where('mutasi.data.0.nominal', '316666.66'));

        $this->actingAs($this->admin)
            ->get(route('admin.escrow.index', ['status' => 'Dibagi']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('tagihan.data', 1)
                ->where('tagihan.data.0.status', 'Dibagi')
                ->where('tagihan.data.0.dapat_diarsipkan', false)
                ->where('daftarStatus', fn ($status) => collect($status)->contains('Dibagi'))
                ->where('ringkasan.5', ['status' => 'Dibagi', 'jumlah' => 1, 'total' => '1050000.00']));
    }

    public function test_tagihan_dibagi_tidak_dapat_diarsipkan(): void
    {
        $data = $this->kasusBagiDana();
        $this->service->putuskan($this->admin, $data['laporan'], KeputusanKendala::BAGI_DANA, self::TANGGAPAN);

        $this->expectException(ValidationException::class);
        $this->tagihan->arsipkan($this->admin, $data['invoice']->refresh(), 'Percobaan arsip tagihan Dibagi.');
    }

    public function test_constraint_postgresql_status_dibagi_dan_keputusan_bagi_dana(): void
    {
        if (DB::getDriverName() !== 'pgsql') {
            $this->markTestSkipped('CHECK constraint status Dibagi/Bagi Dana hanya dipasang di PostgreSQL.');
        }

        $data = $this->kasusBagiDana();
        $this->service->putuskan($this->admin, $data['laporan'], KeputusanKendala::BAGI_DANA, self::TANGGAPAN);

        // Nilai baru diterima constraint (data hasil alur nyata tersimpan).
        $this->assertSame('Dibagi', DB::table('invoice')->where('id', $data['invoice']->id)->value('status'));
        $this->assertSame('Bagi Dana', DB::table('laporan_kendala')->where('id', $data['laporan']->id)->value('keputusan'));

        $lanjutkan = $this->proyekDidanai();
        $laporanLanjutkan = $this->laporDiproses($lanjutkan);
        $this->service->putuskan($this->admin, $laporanLanjutkan, KeputusanKendala::LANJUTKAN_PROYEK, self::TANGGAPAN);

        $pelanggaran = [
            'status invoice tidak dikenal' => fn () => DB::table('invoice')->where('id', $data['invoice']->id)->update(['status' => 'Dibagi Dua']),
            'keputusan tidak dikenal' => fn () => DB::table('laporan_kendala')->where('id', $data['laporan']->id)->update(['keputusan' => 'Bagi Rata']),
            'Bagi Dana tanpa rincian' => fn () => DB::table('laporan_kendala')->where('id', $data['laporan']->id)->update(['bagi_porsi_freelancer' => null]),
            'Bagi Dana dengan porsi nol' => fn () => DB::table('laporan_kendala')->where('id', $data['laporan']->id)->update(['bagi_porsi_freelancer' => '0.00']),
            'Bagi Dana tanpa biaya Klien' => fn () => DB::table('laporan_kendala')->where('id', $data['laporan']->id)->update(['bagi_biaya_klien' => null]),
            'Bagi Dana dengan biaya Klien negatif' => fn () => DB::table('laporan_kendala')->where('id', $data['laporan']->id)->update(['bagi_biaya_klien' => '-1.00']),
            'rincian pada keputusan lain' => fn () => DB::table('laporan_kendala')->where('id', $laporanLanjutkan->id)->update([
                'bagi_porsi_freelancer' => '1.00',
                'bagi_biaya_freelancer' => '0.05',
                'bagi_biaya_klien' => '0.05',
                'bagi_porsi_klien' => '1.00',
                'bagi_milestone' => '[]',
            ]),
        ];

        foreach ($pelanggaran as $kasus => $aksi) {
            try {
                // Savepoint agar kegagalan constraint tidak membatalkan transaksi RefreshDatabase.
                DB::transaction($aksi);
                $this->fail("Constraint seharusnya menolak: {$kasus}.");
            } catch (QueryException $e) {
                $this->assertStringContainsString('check', strtolower($e->getMessage()), $kasus);
            }
        }
    }

    // ---------------------------------------------------------------------
    // Urutan lock dan guard rollback migrasi (review PM Galih, 15 Desember 2026)
    // ---------------------------------------------------------------------

    /**
     * Tabel yang dikunci (SELECT ... FOR UPDATE) selama $aksi, berdasarkan kemunculan pertama.
     *
     * @return list<string>
     */
    private function urutanLock(callable $aksi): array
    {
        $tabel = [];

        DB::listen(function (QueryExecuted $query) use (&$tabel): void {
            if (str_contains(strtolower($query->sql), 'for update')
                && preg_match('/from "([a-z_]+)"/', $query->sql, $cocok) === 1) {
                $tabel[] = $cocok[1];
            }
        });

        $aksi();

        return array_values(array_unique($tabel));
    }

    public function test_urutan_lock_postgresql_keputusan_bagi_dana_dan_kembalikan_dana(): void
    {
        if (DB::getDriverName() !== 'pgsql') {
            $this->markTestSkipped('SQLite mengabaikan FOR UPDATE; urutan lock hanya teramati di PostgreSQL.');
        }

        $bagi = $this->kasusBagiDana();
        $this->assertSame(
            ['proyek', 'invoice', 'laporan_kendala', 'milestone', 'dompet'],
            $this->urutanLock(fn () => $this->service->putuskan($this->admin, $bagi['laporan'], KeputusanKendala::BAGI_DANA, self::TANGGAPAN))
        );

        $kembali = $this->kasusBagiDana();
        $this->assertSame(
            ['proyek', 'invoice', 'laporan_kendala'],
            $this->urutanLock(fn () => $this->service->putuskan($this->admin, $kembali['laporan'], KeputusanKendala::KEMBALIKAN_DANA, self::TANGGAPAN))
        );
    }

    public function test_rollback_migrasi_bagi_dana_ditolak_bila_masih_ada_data_bagi_dana(): void
    {
        $data = $this->kasusBagiDana();
        $this->service->putuskan($this->admin, $data['laporan'], KeputusanKendala::BAGI_DANA, self::TANGGAPAN);

        $migrasi = [
            '2026_12_15_100001_add_bagi_biaya_klien_to_laporan_kendala_table' => '1 laporan kendala berkeputusan Bagi Dana',
            '2026_12_14_200001_add_bagi_dana_to_laporan_kendala_table' => '1 invoice berstatus Dibagi dan 1 laporan',
        ];

        foreach ($migrasi as $berkas => $pesan) {
            $migration = require database_path("migrations/{$berkas}.php");

            try {
                $migration->down();
                $this->fail("Rollback {$berkas} seharusnya ditolak.");
            } catch (RuntimeException $e) {
                $this->assertStringContainsString("Rollback {$berkas} ditolak", $e->getMessage());
                $this->assertStringContainsString($pesan, $e->getMessage());
                $this->assertStringContainsString('Tidak ada data yang dihapus', $e->getMessage());
            }
        }

        // Data dan kolom tetap utuh.
        $this->assertTrue(Schema::hasColumns('laporan_kendala', ['bagi_porsi_freelancer', 'bagi_biaya_klien', 'bagi_porsi_klien']));
        $this->assertSame('16666.67', $data['laporan']->refresh()->bagi_biaya_klien);
        $this->assertSame(KeputusanKendala::BAGI_DANA, $data['laporan']->keputusan);
        $this->assertSame(StatusInvoice::DIBAGI, $data['invoice']->refresh()->status);
    }
}
