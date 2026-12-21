<?php

declare(strict_types=1);

namespace Tests\Feature\Modul5;

use App\Models\User;
use App\Modules\Pembayaran\Enums\StatusInvoice;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\Milestone;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Models\RencanaKerja;
use App\Modules\Shared\Enums\Role;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class RencanaKerjaTest extends TestCase
{
    use RefreshDatabase;

    private User $klien;

    private User $freelancer;

    private Proyek $proyek;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->klien = User::factory()->create(['role' => Role::KLIEN]);
        $this->freelancer = User::factory()->create(['role' => Role::FREELANCER]);
        $this->proyek = Proyek::create([
            'klien_profile_id' => KlienProfile::create(['user_id' => $this->klien->id, 'nama_organisasi' => 'Klien Uji'])->id,
            'freelancer_profile_id' => $this->freelancer->freelancerProfile()->create([])->id,
            'status' => StatusProyek::BERJALAN,
            'harga_disepakati' => '1000000.00',
        ]);
    }

    public function test_freelancer_menyusun_mengajukan_dan_klien_menyetujui_sebagai_milestone(): void
    {
        $invoice = Invoice::create([
            'proyek_id' => $this->proyek->id,
            'nominal_proyek' => '1000000.00',
            'persen_biaya_klien' => '5.00',
            'biaya_klien' => '50000.00',
            'persen_biaya_freelancer' => '5.00',
            'biaya_freelancer' => '50000.00',
            'total' => '1050000.00',
            'jatuh_tempo' => now()->addDay(),
            'waktu_bayar' => now(),
            'status' => StatusInvoice::DANA_DITAHAN,
        ]);
        $escrowAwal = $invoice->refresh()->getRawOriginal();

        $this->simpan()->assertSessionHasNoErrors();
        $rencana = RencanaKerja::sole();
        $this->assertSame('Draf', $rencana->status);
        $this->assertDatabaseCount('milestone', 0);

        $this->ajukan($rencana->versiDraf())->assertSessionHasNoErrors();
        $this->assertSame('Diajukan', $rencana->fresh()->status);
        $this->assertDatabaseCount('milestone', 0);

        $this->setujui($rencana->versiDraf())->assertSessionHasNoErrors();
        $this->assertSame('Diterapkan', $rencana->fresh()->status);
        $this->assertDatabaseCount('milestone', 1);
        $task = Milestone::sole();
        $this->assertSame('600000.00', $task->bobot_nominal);
        $this->assertSame('Hasil dapat digunakan pelanggan.', $task->kriteria_penerimaan);

        $this->setujui($rencana->versiDraf())->assertSessionHasNoErrors();
        $this->assertDatabaseCount('milestone', 1);
        $this->assertDatabaseHas('log_aktivitas', ['aksi' => 'AJUKAN_RENCANA_KERJA']);
        $this->assertDatabaseHas('log_aktivitas', ['aksi' => 'SETUJUI_RENCANA_KERJA']);
        $this->assertSame('To-Do', $task->status->value);
        $this->assertSame(StatusProyek::BERJALAN, $this->proyek->refresh()->status);
        $this->assertSame($escrowAwal, $invoice->refresh()->getRawOriginal());
        $this->assertNull($invoice->waktu_lepas);
        $this->assertDatabaseCount('mutasi_dompet', 0);
    }

    public function test_draf_privat_hanya_terlihat_freelancer_dan_usulan_terlihat_klien(): void
    {
        $this->simpan()->assertSessionHasNoErrors();
        $workspace = route('proyek.show', $this->proyek);

        $this->actingAs($this->freelancer)->get($workspace)->assertInertia(fn (Assert $page) => $page
            ->where('rencana.status', 'Draf')
            ->where('can.susun_rencana', true)
            ->has('templateRencana.website')
            ->has('templateRencana.desain'));

        $this->actingAs($this->klien)->get($workspace)->assertInertia(fn (Assert $page) => $page
            ->where('rencana', null)
            ->where('templateRencana', null)
            ->where('can.setujui_rencana', false));

        $this->ajukan(RencanaKerja::sole()->versiDraf())->assertSessionHasNoErrors();

        $this->actingAs($this->klien)->get($workspace)->assertInertia(fn (Assert $page) => $page
            ->where('rencana.status', 'Diajukan')
            ->where('can.setujui_rencana', true));

        $this->setujui(RencanaKerja::sole()->versiDraf())->assertSessionHasNoErrors();

        $this->actingAs($this->freelancer)->get($workspace)->assertInertia(fn (Assert $page) => $page
            ->where('rencana.status', 'Diterapkan')
            ->where('proyek.milestones.0.kriteria_penerimaan', 'Hasil dapat digunakan pelanggan.'));
    }

    public function test_usulan_tidak_bisa_disetujui_ke_proyek_yang_sudah_punya_task(): void
    {
        $this->simpan();
        $this->ajukan(RencanaKerja::sole()->versiDraf());
        Milestone::create(['proyek_id' => $this->proyek->id, 'judul' => 'Task lama', 'bobot_nominal' => '100000.00', 'deadline' => now()->addDay(), 'status' => 'To-Do']);
        $this->setujui(RencanaKerja::sole()->versiDraf())
            ->assertSessionHasErrors('rencana');
        $this->assertSame('Diajukan', RencanaKerja::sole()->status);
    }

    public function test_bobot_melebihi_kontrak_dan_tenggat_terbalik_ditolak(): void
    {
        $data = $this->data();
        $data['item'][0]['bobot_nominal'] = '1000000.01';
        $this->simpan($data)->assertSessionHasErrors('item.0.bobot_nominal');
        $this->assertDatabaseCount('rencana_kerja', 0);

        $data = $this->data(2);
        $data['item'][1]['deadline'] = '2026-01-01';
        $this->simpan($data)->assertSessionHasErrors('rencana');
        $this->assertDatabaseCount('milestone', 0);
    }

    public function test_hanya_freelancer_pemilik_yang_menyusun_dan_klien_pemilik_yang_menyetujui(): void
    {
        $this->simpan()->assertSessionHasNoErrors();
        $versi = RencanaKerja::sole()->versiDraf();
        $this->ajukan($versi)->assertSessionHasNoErrors();

        foreach ([
            User::factory()->create(['role' => Role::FREELANCER]),
            $this->klien,
            User::factory()->create(['role' => Role::ADMIN]),
        ] as $lain) {
            $this->actingAs($lain)->post(route('proyek.rencana.simpan', $this->proyek), $this->data())->assertForbidden();
            $this->post(route('proyek.rencana.ajukan', $this->proyek), [
                'konfirmasi' => true, 'versi_draf' => $versi,
            ])->assertForbidden();
        }

        foreach ([
            User::factory()->create(['role' => Role::KLIEN]),
            $this->freelancer,
            User::factory()->create(['role' => Role::ADMIN]),
        ] as $lain) {
            $this->actingAs($lain)->post(route('proyek.rencana.setujui', $this->proyek), [
                'konfirmasi' => true, 'versi_draf' => $versi,
            ])->assertForbidden();
        }

        $this->assertDatabaseCount('milestone', 0);
    }

    public function test_task_berbukti_tidak_dapat_diubah_setelah_rencana_disetujui(): void
    {
        $this->simpan();
        $this->ajukan(RencanaKerja::sole()->versiDraf());
        $this->setujui(RencanaKerja::sole()->versiDraf())->assertSessionHasNoErrors();
        $task = Milestone::sole();
        $task->submissions()->create(['tautan' => 'https://example.test/bukti']);
        $this->actingAs($this->klien)->put(route('proyek.milestone.update', [$this->proyek, $task]), [
            'judul' => 'Ruang lingkup berubah', 'bobot_nominal' => '500000.00', 'deadline' => '2027-01-20',
        ])->assertSessionHasErrors('milestone');
        $this->assertSame('Hasil akhir', $task->fresh()->judul);
    }

    public function test_draf_dari_tab_lain_tidak_diajukan_tanpa_tinjauan_ulang(): void
    {
        $this->simpan()->assertSessionHasNoErrors();
        $versiLama = RencanaKerja::sole()->versiDraf();
        $data = $this->data();
        $data['item'][0]['judul'] = 'Draf dari tab lain';
        $this->simpan($data)->assertSessionHasNoErrors();

        $this->ajukan($versiLama)->assertSessionHasErrors('rencana');
        $this->assertDatabaseCount('milestone', 0);
        $this->ajukan(RencanaKerja::sole()->versiDraf())->assertSessionHasNoErrors();
        $this->setujui(RencanaKerja::sole()->versiDraf())->assertSessionHasNoErrors();
        $this->assertSame('Draf dari tab lain', Milestone::sole()->judul);
    }

    public function test_bobot_eksponen_dan_presisi_berlebih_ditolak(): void
    {
        foreach (['1e3', '125.999'] as $nominal) {
            $data = $this->data();
            $data['item'][0]['bobot_nominal'] = $nominal;
            $this->simpan($data)->assertSessionHasErrors('item.0.bobot_nominal');
        }

        $this->assertDatabaseCount('rencana_kerja', 0);
    }

    public function test_klien_meminta_revisi_dan_freelancer_memperbaiki_lalu_mengajukan_ulang(): void
    {
        $this->simpan();
        $this->ajukan(RencanaKerja::sole()->versiDraf());

        $this->actingAs($this->klien)->post(route('proyek.rencana.revisi', $this->proyek), [
            'alasan' => 'Bobot tahap 1 terlalu besar.',
        ])->assertSessionHasNoErrors();

        $rencana = RencanaKerja::sole();
        $this->assertSame('Revisi', $rencana->status);
        $this->assertSame('Bobot tahap 1 terlalu besar.', $rencana->catatan_revisi);
        $this->assertDatabaseCount('milestone', 0);

        $data = $this->data();
        $data['item'][0]['bobot_nominal'] = '300000.00';
        $this->simpan($data)->assertSessionHasNoErrors();
        $this->assertSame('Draf', $rencana->fresh()->status);
        $this->assertNull($rencana->fresh()->catatan_revisi);

        $this->ajukan($rencana->fresh()->versiDraf())->assertSessionHasNoErrors();
        $this->setujui($rencana->fresh()->versiDraf())->assertSessionHasNoErrors();
        $this->assertSame('300000.00', Milestone::sole()->bobot_nominal);
    }

    public function test_usulan_tidak_dapat_diubah_saat_menunggu_persetujuan(): void
    {
        $this->simpan();
        $this->ajukan(RencanaKerja::sole()->versiDraf());

        $this->simpan()->assertSessionHasErrors('rencana');
        $this->assertSame('Diajukan', RencanaKerja::sole()->status);
    }

    private function setujui(string $versi)
    {
        return $this->actingAs($this->klien)->post(route('proyek.rencana.setujui', $this->proyek), [
            'konfirmasi' => true,
            'versi_draf' => $versi,
        ]);
    }

    private function ajukan(string $versi)
    {
        return $this->actingAs($this->freelancer)->post(route('proyek.rencana.ajukan', $this->proyek), [
            'konfirmasi' => true,
            'versi_draf' => $versi,
        ]);
    }

    private function simpan(?array $data = null)
    {
        return $this->actingAs($this->freelancer)->post(route('proyek.rencana.simpan', $this->proyek), $data ?? $this->data());
    }

    private function data(int $jumlah = 1): array
    {
        $items = [];
        for ($i = 0; $i < $jumlah; $i++) {
            $items[] = [
                'judul' => 'Hasil akhir',
                'bobot_nominal' => '600000.00',
                'deadline' => sprintf('2027-01-%02d', $i + 1),
                'kriteria_penerimaan' => 'Hasil dapat digunakan pelanggan.',
                'panduan_bukti' => 'Tautan pratinjau yang dapat dibuka.',
            ];
        }

        return ['jenis' => 'website', 'hasil_utama' => 'Website profil usaha.', 'item' => $items];
    }
}
