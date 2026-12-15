<?php

declare(strict_types=1);

namespace Tests\Feature\Modul6;

use App\Models\User;
use App\Modules\Kendala\Enums\KategoriKendala;
use App\Modules\Kendala\Enums\StatusLaporanKendala;
use App\Modules\Kendala\Models\LaporanKendala;
use App\Modules\Pembayaran\Enums\StatusInvoice;
use App\Modules\Pembayaran\Enums\TipeMutasi;
use App\Modules\Pembayaran\Models\Dompet;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Pembayaran\Models\MutasiDompet;
use App\Modules\Pembayaran\Services\TagihanEscrowService;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\LogAktivitas;
use Database\Seeders\PengaturanSistemSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * Revisi PBI-M6-03 (KE-23) — Arsip dan pemulihan tagihan escrow.
 *
 * Hanya tagihan Dibatalkan (termasuk yang dibatalkan otomatis karena kedaluwarsa) yang dapat
 * diarsipkan. Arsip mengisi diarsipkan_pada; data tidak pernah dihapus.
 */
class ArsipTagihanTest extends TestCase
{
    use RefreshDatabase;

    private const ALASAN = 'Tagihan batal, dirapikan dari daftar aktif.';

    private TagihanEscrowService $service;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(PengaturanSistemSeeder::class);
        $this->service = app(TagihanEscrowService::class);
        $this->admin = User::factory()->create(['role' => Role::ADMIN]);
    }

    // ---------------------------------------------------------------------
    // Fixture
    // ---------------------------------------------------------------------

    private function terbitkan(): Invoice
    {
        $klien = User::factory()->create(['role' => Role::KLIEN]);
        $freelancer = User::factory()->create(['role' => Role::FREELANCER]);
        $klienProfile = KlienProfile::create(['user_id' => $klien->id, 'nama_organisasi' => 'Klien Uji']);
        $freelancerProfile = FreelancerProfile::create(['user_id' => $freelancer->id, 'total_bulan_pengalaman' => 12]);

        $proyek = Proyek::create([
            'klien_profile_id' => $klienProfile->id,
            'freelancer_profile_id' => $freelancerProfile->id,
            'status' => StatusProyek::MENUNGGU_PENDANAAN,
            'harga_disepakati' => '1500000.00',
        ]);

        return $this->service->terbitkanTagihan($proyek->id);
    }

    private function dibatalkan(): Invoice
    {
        $invoice = $this->terbitkan();
        $this->service->batalkanOlehKlien($this->klienDari($invoice), $invoice);

        return $invoice->refresh();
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

    private function logTerakhir(string $aksi): LogAktivitas
    {
        return LogAktivitas::query()->where('aksi', $aksi)->latest('id')->firstOrFail();
    }

    private function jumlahLog(string $aksi): int
    {
        return LogAktivitas::query()->where('aksi', $aksi)->count();
    }

    // ---------------------------------------------------------------------
    // Klien
    // ---------------------------------------------------------------------

    public function test_klien_mengarsipkan_tagihan_dibatalkan_miliknya(): void
    {
        $invoice = $this->dibatalkan();
        $klien = $this->klienDari($invoice);

        $this->actingAs($klien)
            ->patch(route('tagihan.arsip', $invoice), ['alasan' => self::ALASAN])
            ->assertRedirect(route('tagihan.index'))
            ->assertSessionHasNoErrors();

        $invoice->refresh();
        $this->assertNotNull($invoice->diarsipkan_pada);
        $this->assertSame(StatusInvoice::DIBATALKAN, $invoice->status);

        $log = $this->logTerakhir('ARSIPKAN_TAGIHAN');
        $this->assertSame($klien->id, $log->user_id);
        $this->assertSame($invoice->id, $log->entitas_id);
        $this->assertNull($log->data_lama['diarsipkan_pada']);
        $this->assertNotNull($log->data_baru['diarsipkan_pada']);
        $this->assertSame('Klien', $log->data_baru['peran']);
        $this->assertSame(self::ALASAN, $log->data_baru['alasan']);

        $this->actingAs($klien)
            ->get(route('tagihan.index'))
            ->assertInertia(fn (Assert $page) => $page->has('tagihan.data', 0));
    }

    public function test_klien_wajib_mengisi_alasan_minimal_sepuluh_karakter(): void
    {
        $invoice = $this->dibatalkan();
        $klien = $this->klienDari($invoice);

        $this->actingAs($klien)
            ->patch(route('tagihan.arsip', $invoice))
            ->assertSessionHasErrors(['alasan' => 'Alasan pengarsipan wajib diisi.']);

        $this->actingAs($klien)
            ->patch(route('tagihan.arsip', $invoice), ['alasan' => 'pendek'])
            ->assertSessionHasErrors(['alasan' => 'Alasan pengarsipan minimal 10 karakter.']);

        $this->assertNull($invoice->fresh()->diarsipkan_pada);
        $this->assertSame(0, $this->jumlahLog('ARSIPKAN_TAGIHAN'));
    }

    public function test_klien_mengarsipkan_tagihan_yang_dibatalkan_otomatis_karena_kedaluwarsa(): void
    {
        $invoice = $this->terbitkan();
        $this->travel(3)->days();
        $this->service->batalkanKedaluwarsa();
        $this->assertSame(StatusInvoice::DIBATALKAN, $invoice->fresh()->status);

        $this->actingAs($this->klienDari($invoice))
            ->patch(route('tagihan.arsip', $invoice), ['alasan' => self::ALASAN])
            ->assertSessionHasNoErrors();

        $this->assertNotNull($invoice->fresh()->diarsipkan_pada);
    }

    public function test_klien_tidak_dapat_mengarsipkan_tagihan_klien_lain(): void
    {
        $invoice = $this->dibatalkan();

        $this->actingAs($this->klienLain())
            ->patch(route('tagihan.arsip', $invoice), ['alasan' => self::ALASAN])
            ->assertForbidden();

        $this->assertNull($invoice->fresh()->diarsipkan_pada);
        $this->assertSame(0, $this->jumlahLog('ARSIPKAN_TAGIHAN'));
    }

    public function test_rincian_klien_menampilkan_izin_arsip_dan_tetap_dapat_dibuka_setelah_diarsipkan(): void
    {
        $invoice = $this->dibatalkan();
        $klien = $this->klienDari($invoice);

        $this->actingAs($klien)
            ->get(route('tagihan.show', $invoice))
            ->assertInertia(fn (Assert $page) => $page
                ->where('izin.arsip', true)
                ->where('tagihan.diarsipkan_pada', null));

        $this->service->arsipkan($klien, $invoice, self::ALASAN);

        $this->actingAs($klien)
            ->get(route('tagihan.show', $invoice))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('izin.arsip', false)
                ->whereNot('tagihan.diarsipkan_pada', null));
    }

    // ---------------------------------------------------------------------
    // Status dan prasyarat
    // ---------------------------------------------------------------------

    public function test_semua_status_selain_dibatalkan_ditolak(): void
    {
        $statusDitolak = array_filter(StatusInvoice::cases(), fn (StatusInvoice $s) => $s !== StatusInvoice::DIBATALKAN);

        foreach ($statusDitolak as $status) {
            $invoice = $this->terbitkan();
            $invoice->update(['status' => $status]);

            $this->actingAs($this->klienDari($invoice))
                ->patch(route('tagihan.arsip', $invoice), ['alasan' => self::ALASAN])
                ->assertSessionHasErrors('tagihan');

            $this->actingAs($this->admin)
                ->patch(route('admin.escrow.arsip', $invoice), ['alasan' => self::ALASAN])
                ->assertSessionHasErrors('tagihan');

            $this->assertNull($invoice->fresh()->diarsipkan_pada, "Status {$status->value} tidak boleh diarsipkan.");
        }

        $this->assertSame(0, $this->jumlahLog('ARSIPKAN_TAGIHAN'));
    }

    public function test_tagihan_dengan_mutasi_dompet_ditolak(): void
    {
        $invoice = $this->dibatalkan();
        $dompet = Dompet::create(['freelancer_profile_id' => $invoice->proyek->freelancer_profile_id, 'saldo' => '100.00']);
        MutasiDompet::create([
            'dompet_id' => $dompet->id,
            'invoice_id' => $invoice->id,
            'tipe' => TipeMutasi::KREDIT,
            'nominal' => '100.00',
            'saldo_sesudah' => '100.00',
            'keterangan' => 'Fixture data tidak konsisten',
        ]);

        $this->actingAs($this->klienDari($invoice))
            ->patch(route('tagihan.arsip', $invoice), ['alasan' => self::ALASAN])
            ->assertSessionHasErrors(['tagihan' => 'Tagihan yang memiliki mutasi dompet tidak dapat diarsipkan.']);

        $this->actingAs($this->admin)
            ->patch(route('admin.escrow.arsip', $invoice), ['alasan' => self::ALASAN])
            ->assertSessionHasErrors('tagihan');

        $this->assertNull($invoice->fresh()->diarsipkan_pada);
    }

    public function test_tagihan_dengan_laporan_kendala_ditolak(): void
    {
        $invoice = $this->dibatalkan();
        $klien = $this->klienDari($invoice);
        LaporanKendala::create([
            'proyek_id' => $invoice->proyek_id,
            'pelapor_id' => $klien->id,
            'kategori' => KategoriKendala::KOMUNIKASI,
            'deskripsi' => 'Fixture laporan pada proyek yang tagihannya dibatalkan.',
            'status' => StatusLaporanKendala::DILAPORKAN,
        ]);

        $this->actingAs($klien)
            ->patch(route('tagihan.arsip', $invoice), ['alasan' => self::ALASAN])
            ->assertSessionHasErrors(['tagihan' => 'Tagihan yang proyeknya memiliki laporan kendala tidak dapat diarsipkan.']);

        $this->actingAs($this->admin)
            ->patch(route('admin.escrow.arsip', $invoice), ['alasan' => self::ALASAN])
            ->assertSessionHasErrors('tagihan');

        $this->assertNull($invoice->fresh()->diarsipkan_pada);
    }

    // ---------------------------------------------------------------------
    // Admin
    // ---------------------------------------------------------------------

    public function test_admin_wajib_mengisi_alasan_minimal_sepuluh_karakter(): void
    {
        $invoice = $this->dibatalkan();

        $this->actingAs($this->admin)
            ->patch(route('admin.escrow.arsip', $invoice))
            ->assertSessionHasErrors(['alasan' => 'Alasan pengarsipan wajib diisi.']);

        $this->actingAs($this->admin)
            ->patch(route('admin.escrow.arsip', $invoice), ['alasan' => 'pendek'])
            ->assertSessionHasErrors(['alasan' => 'Alasan pengarsipan minimal 10 karakter.']);

        $this->assertNull($invoice->fresh()->diarsipkan_pada);
        $this->assertSame(0, $this->jumlahLog('ARSIPKAN_TAGIHAN'));
    }

    public function test_admin_mengarsipkan_tagihan_klien_mana_pun_dengan_alasan(): void
    {
        $invoice = $this->dibatalkan();

        $this->actingAs($this->admin)
            ->from(route('admin.escrow.index'))
            ->patch(route('admin.escrow.arsip', $invoice), ['alasan' => self::ALASAN])
            ->assertRedirect(route('admin.escrow.index'))
            ->assertSessionHasNoErrors();

        $this->assertNotNull($invoice->fresh()->diarsipkan_pada);

        $log = $this->logTerakhir('ARSIPKAN_TAGIHAN');
        $this->assertSame($this->admin->id, $log->user_id);
        $this->assertSame('Admin', $log->data_baru['peran']);
        $this->assertSame(self::ALASAN, $log->data_baru['alasan']);

        // Arsip Admin juga menyembunyikan dari daftar Klien.
        $this->actingAs($this->klienDari($invoice))
            ->get(route('tagihan.index'))
            ->assertInertia(fn (Assert $page) => $page->has('tagihan.data', 0));
    }

    public function test_filter_diarsipkan_admin(): void
    {
        $aktif = $this->terbitkan();
        $diarsipkan = $this->dibatalkan();
        $this->service->arsipkan($this->admin, $diarsipkan, self::ALASAN);

        $this->actingAs($this->admin)
            ->get(route('admin.escrow.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/escrow/index')
                ->has('tagihan.data', 1)
                ->where('tagihan.data.0.id', $aktif->id)
                ->where('filter.arsip', false));

        $this->actingAs($this->admin)
            ->get(route('admin.escrow.index', ['arsip' => 1]))
            ->assertInertia(fn (Assert $page) => $page
                ->has('tagihan.data', 1)
                ->where('tagihan.data.0.id', $diarsipkan->id)
                ->where('tagihan.data.0.dapat_diarsipkan', false)
                ->whereNot('tagihan.data.0.diarsipkan_pada', null)
                ->where('filter.arsip', true));
    }

    public function test_admin_memulihkan_tagihan_dan_tercatat_di_log(): void
    {
        $invoice = $this->dibatalkan();
        $klien = $this->klienDari($invoice);
        $this->service->arsipkan($klien, $invoice, self::ALASAN);

        $this->actingAs($this->admin)
            ->from(route('admin.escrow.index', ['arsip' => 1]))
            ->patch(route('admin.escrow.pulihkan', $invoice))
            ->assertRedirect(route('admin.escrow.index', ['arsip' => 1]))
            ->assertSessionHasNoErrors();

        $this->assertNull($invoice->fresh()->diarsipkan_pada);

        $log = $this->logTerakhir('PULIHKAN_TAGIHAN');
        $this->assertSame($this->admin->id, $log->user_id);
        $this->assertNotNull($log->data_lama['diarsipkan_pada']);
        $this->assertNull($log->data_baru['diarsipkan_pada']);

        $this->actingAs($klien)
            ->get(route('tagihan.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->has('tagihan.data', 1)
                ->where('tagihan.data.0.dapat_diarsipkan', true));
    }

    // ---------------------------------------------------------------------
    // Otorisasi
    // ---------------------------------------------------------------------

    public function test_klien_tidak_dapat_memulihkan(): void
    {
        $invoice = $this->dibatalkan();
        $klien = $this->klienDari($invoice);
        $this->service->arsipkan($klien, $invoice, self::ALASAN);

        $this->actingAs($klien)->patch(route('admin.escrow.pulihkan', $invoice))->assertForbidden();
        $this->actingAs($klien)->patch(route('admin.escrow.arsip', $invoice), ['alasan' => self::ALASAN])->assertForbidden();

        $this->assertNotNull($invoice->fresh()->diarsipkan_pada);
        $this->assertSame(0, $this->jumlahLog('PULIHKAN_TAGIHAN'));
    }

    public function test_freelancer_ditolak_di_semua_rute_arsip(): void
    {
        $invoice = $this->dibatalkan();
        $freelancer = $this->freelancerDari($invoice);

        $this->actingAs($freelancer)->patch(route('tagihan.arsip', $invoice), ['alasan' => self::ALASAN])->assertForbidden();
        $this->actingAs($freelancer)->patch(route('admin.escrow.arsip', $invoice), ['alasan' => self::ALASAN])->assertForbidden();
        $this->actingAs($freelancer)->patch(route('admin.escrow.pulihkan', $invoice))->assertForbidden();

        $this->assertNull($invoice->fresh()->diarsipkan_pada);
    }

    public function test_tamu_diarahkan_ke_login(): void
    {
        $invoice = $this->dibatalkan();

        $this->patch(route('tagihan.arsip', $invoice), ['alasan' => self::ALASAN])->assertRedirect(route('login'));
        $this->patch(route('admin.escrow.arsip', $invoice), ['alasan' => self::ALASAN])->assertRedirect(route('login'));
        $this->patch(route('admin.escrow.pulihkan', $invoice))->assertRedirect(route('login'));

        $this->assertNull($invoice->fresh()->diarsipkan_pada);
    }

    // ---------------------------------------------------------------------
    // Idempotensi dan keutuhan data
    // ---------------------------------------------------------------------

    public function test_arsip_dan_pulihkan_berulang_idempoten_tanpa_log_ganda(): void
    {
        $invoice = $this->dibatalkan();
        $klien = $this->klienDari($invoice);

        $this->actingAs($klien)->patch(route('tagihan.arsip', $invoice), ['alasan' => self::ALASAN])->assertSessionHasNoErrors();
        $waktuArsip = $invoice->fresh()->diarsipkan_pada;
        $this->travel(1)->minutes();
        $this->actingAs($klien)->patch(route('tagihan.arsip', $invoice), ['alasan' => self::ALASAN])->assertSessionHasNoErrors();
        $this->actingAs($this->admin)
            ->patch(route('admin.escrow.arsip', $invoice), ['alasan' => self::ALASAN])
            ->assertSessionHasNoErrors();

        $this->assertSame(1, $this->jumlahLog('ARSIPKAN_TAGIHAN'));
        $this->assertTrue($waktuArsip->equalTo($invoice->fresh()->diarsipkan_pada));

        $this->actingAs($this->admin)->patch(route('admin.escrow.pulihkan', $invoice))->assertSessionHasNoErrors();
        $this->actingAs($this->admin)->patch(route('admin.escrow.pulihkan', $invoice))->assertSessionHasNoErrors();

        $this->assertSame(1, $this->jumlahLog('PULIHKAN_TAGIHAN'));
        $this->assertNull($invoice->fresh()->diarsipkan_pada);
    }

    public function test_data_tetap_ada_setelah_diarsipkan_dan_freelancer_tetap_melihatnya(): void
    {
        $invoice = $this->dibatalkan();
        $this->service->arsipkan($this->admin, $invoice, self::ALASAN);

        $this->assertDatabaseHas('invoice', [
            'id' => $invoice->id,
            'proyek_id' => $invoice->proyek_id,
            'status' => StatusInvoice::DIBATALKAN->value,
            'total' => '1575000.00',
        ]);
        $this->assertDatabaseHas('proyek', ['id' => $invoice->proyek_id]);
        $this->assertSame(1, Invoice::query()->count());

        $this->actingAs($this->freelancerDari($invoice))
            ->get(route('tagihan.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->has('tagihan.data', 1)
                ->where('tagihan.data.0.id', $invoice->id));
    }
}
