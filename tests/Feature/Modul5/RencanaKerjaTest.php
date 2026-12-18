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

    private Proyek $proyek;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->klien = User::factory()->create(['role' => Role::KLIEN]);
        $this->proyek = Proyek::create([
            'klien_profile_id' => KlienProfile::create(['user_id' => $this->klien->id, 'nama_organisasi' => 'Klien Uji'])->id,
            'freelancer_profile_id' => User::factory()->create(['role' => Role::FREELANCER])->freelancerProfile()->create([])->id,
            'status' => StatusProyek::BERJALAN,
            'harga_disepakati' => '1000000.00',
        ]);
    }

    public function test_klien_menyimpan_draf_dan_menerapkannya_sebagai_milestone(): void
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

        $this->terapkan($rencana->versiDraf())
            ->assertSessionHasNoErrors();
        $this->assertSame('Diterapkan', $rencana->fresh()->status);
        $this->assertDatabaseCount('milestone', 1);
        $task = Milestone::sole();
        $this->assertSame('600000.00', $task->bobot_nominal);
        $this->assertSame('Hasil dapat digunakan pelanggan.', $task->kriteria_penerimaan);
        $this->terapkan($rencana->versiDraf())
            ->assertSessionHasNoErrors();
        $this->assertDatabaseCount('milestone', 1);
        $this->assertDatabaseHas('log_aktivitas', ['aksi' => 'TERAPKAN_RENCANA_KERJA']);
        $this->assertSame('To-Do', $task->status->value);
        $this->assertSame(StatusProyek::BERJALAN, $this->proyek->refresh()->status);
        $this->assertSame($escrowAwal, $invoice->refresh()->getRawOriginal());
        $this->assertNull($invoice->waktu_lepas);
        $this->assertDatabaseCount('mutasi_dompet', 0);
    }

    public function test_draf_hanya_terlihat_oleh_klien_dan_kriteria_terapan_terlihat_oleh_freelancer(): void
    {
        $this->simpan()->assertSessionHasNoErrors();
        $workspace = route('proyek.show', $this->proyek);
        $freelancer = $this->proyek->freelancerProfile->user;
        $this->get($workspace)->assertInertia(fn (Assert $page) => $page
            ->where('rencana.status', 'Draf')
            ->has('templateRencana.website')
            ->has('templateRencana.desain'));
        $this->actingAs($freelancer)->get($workspace)->assertInertia(fn (Assert $page) => $page
            ->where('rencana', null)
            ->where('templateRencana', null));

        $this->terapkan(RencanaKerja::sole()->versiDraf())->assertSessionHasNoErrors();
        $this->actingAs($freelancer)->get($workspace)->assertInertia(fn (Assert $page) => $page
            ->where('rencana', null)
            ->where('proyek.milestones.0.kriteria_penerimaan', 'Hasil dapat digunakan pelanggan.'));
    }

    public function test_draf_tidak_bisa_diterapkan_ke_proyek_yang_sudah_punya_task(): void
    {
        $this->simpan();
        Milestone::create(['proyek_id' => $this->proyek->id, 'judul' => 'Task lama', 'bobot_nominal' => '100000.00', 'deadline' => now()->addDay(), 'status' => 'To-Do']);
        $this->terapkan(RencanaKerja::sole()->versiDraf())
            ->assertSessionHasErrors('rencana');
        $this->assertSame('Draf', RencanaKerja::sole()->status);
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

    public function test_hanya_klien_pemilik_yang_dapat_menyusun_dan_menerapkan(): void
    {
        $this->simpan()->assertSessionHasNoErrors();
        $versi = RencanaKerja::sole()->versiDraf();
        foreach ([
            User::factory()->create(['role' => Role::KLIEN]),
            $this->proyek->freelancerProfile->user,
            User::factory()->create(['role' => Role::ADMIN]),
        ] as $lain) {
            $this->actingAs($lain)->post(route('proyek.rencana.simpan', $this->proyek), $this->data())->assertForbidden();
            $this->post(route('proyek.rencana.terapkan', $this->proyek), [
                'konfirmasi' => true, 'versi_draf' => $versi,
            ])->assertForbidden();
        }
        $this->assertDatabaseCount('milestone', 0);
    }

    public function test_task_berbukti_tidak_dapat_diubah_setelah_rencana_diterapkan(): void
    {
        $this->simpan();
        $this->terapkan(RencanaKerja::sole()->versiDraf())->assertSessionHasNoErrors();
        $task = Milestone::sole();
        $task->submissions()->create(['tautan' => 'https://example.test/bukti']);
        $this->actingAs($this->klien)->put(route('proyek.milestone.update', [$this->proyek, $task]), [
            'judul' => 'Ruang lingkup berubah', 'bobot_nominal' => '500000.00', 'deadline' => '2027-01-20',
        ])->assertSessionHasErrors('milestone');
        $this->assertSame('Hasil akhir', $task->fresh()->judul);
    }

    public function test_draf_dari_tab_lain_tidak_diterapkan_tanpa_tinjauan_ulang(): void
    {
        $this->simpan()->assertSessionHasNoErrors();
        $versiLama = RencanaKerja::sole()->versiDraf();
        $data = $this->data();
        $data['item'][0]['judul'] = 'Draf dari tab lain';
        $this->simpan($data)->assertSessionHasNoErrors();

        $this->terapkan($versiLama)->assertSessionHasErrors('rencana');
        $this->assertDatabaseCount('milestone', 0);
        $this->terapkan(RencanaKerja::sole()->versiDraf())->assertSessionHasNoErrors();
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

    private function terapkan(string $versi)
    {
        return $this->actingAs($this->klien)->post(route('proyek.rencana.terapkan', $this->proyek), [
            'konfirmasi' => true,
            'versi_draf' => $versi,
        ]);
    }

    private function simpan(?array $data = null)
    {
        return $this->actingAs($this->klien)->post(route('proyek.rencana.simpan', $this->proyek), $data ?? $this->data());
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
