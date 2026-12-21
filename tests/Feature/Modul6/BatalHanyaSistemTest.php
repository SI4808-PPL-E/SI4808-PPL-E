<?php

declare(strict_types=1);

namespace Tests\Feature\Modul6;

use App\Models\User;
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
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * PBI-M6-03 (KE-23) — Batas pembatalan tagihan oleh Klien: setelah jatuh tempo
 * pembatalan hanya boleh dilakukan sistem (scheduler), bukan Klien.
 */
class BatalHanyaSistemTest extends TestCase
{
    use RefreshDatabase;

    private TagihanEscrowService $service;

    private Invoice $invoice;

    private User $klien;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->seed(PengaturanSistemSeeder::class);
        $this->service = app(TagihanEscrowService::class);

        $this->klien = User::factory()->create(['role' => Role::KLIEN]);
        $klienProfile = KlienProfile::create([
            'user_id' => $this->klien->id,
            'nama_organisasi' => 'Klien Batal',
        ]);
        $freelancer = User::factory()->create(['role' => Role::FREELANCER]);
        $freelancerProfile = FreelancerProfile::create([
            'user_id' => $freelancer->id,
            'bio' => 'Freelancer Uji',
            'total_bulan_pengalaman' => 12,
        ]);

        $proyek = Proyek::create([
            'klien_profile_id' => $klienProfile->id,
            'freelancer_profile_id' => $freelancerProfile->id,
            'status' => StatusProyek::MENUNGGU_PENDANAAN,
            'harga_disepakati' => '1500000.00',
        ]);

        // Jatuh tempo = 2 hari sejak terbit (batas_setoran_escrow_hari dari seeder).
        $this->invoice = $this->service->terbitkanTagihan($proyek->id);
    }

    public function test_klien_tidak_dapat_membatalkan_tagihan_setelah_jatuh_tempo(): void
    {
        $this->travel(49)->hours();

        $this->batal()
            ->assertSessionHasErrors([
                'tagihan' => 'Batas setoran sudah lewat. Tagihan dibatalkan otomatis oleh sistem.',
            ]);

        $invoice = $this->invoice->fresh();
        $this->assertSame(StatusInvoice::BELUM_DIBAYAR, $invoice->status);
        $this->assertNull($invoice->waktu_batal);
        $this->assertSame(StatusProyek::MENUNGGU_PENDANAAN, $invoice->proyek->fresh()->status);
        $this->assertNull($invoice->proyek->fresh()->alasan_batal);
        $this->assertSame(0, LogAktivitas::query()->where('aksi', 'BATALKAN_TAGIHAN')->count());
    }

    public function test_klien_masih_dapat_membatalkan_tagihan_sebelum_jatuh_tempo(): void
    {
        $this->travel(47)->hours();

        $this->batal()
            ->assertRedirect(route('tagihan.show', $this->invoice))
            ->assertSessionHasNoErrors();

        $invoice = $this->invoice->fresh();
        $this->assertSame(StatusInvoice::DIBATALKAN, $invoice->status);
        $this->assertNotNull($invoice->waktu_batal);
        $this->assertSame(StatusProyek::DIBATALKAN, $invoice->proyek->fresh()->status);
        $this->assertDatabaseHas('log_aktivitas', [
            'aksi' => 'BATALKAN_TAGIHAN',
            'user_id' => $this->klien->id,
            'entitas_id' => $invoice->id,
        ]);
    }

    public function test_rincian_tagihan_menutup_izin_batal_setelah_jatuh_tempo(): void
    {
        $url = route('tagihan.show', $this->invoice);

        $this->actingAs($this->klien)->get($url)
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('tagihan/show')
                ->where('tagihan.status', 'Belum Dibayar')
                ->where('tagihan.lewat_jatuh_tempo', false)
                ->where('izin.batal', true));

        $this->travel(49)->hours();

        $this->actingAs($this->klien)->get($url)
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('tagihan.status', 'Belum Dibayar')
                ->where('tagihan.lewat_jatuh_tempo', true)
                ->where('izin.setor', false)
                ->where('izin.batal', false));

        $this->assertSame(StatusInvoice::BELUM_DIBAYAR, $this->invoice->fresh()->status);
    }

    private function batal()
    {
        return $this->actingAs($this->klien)
            ->patch(route('tagihan.batal', $this->invoice), ['konfirmasi' => true]);
    }
}
