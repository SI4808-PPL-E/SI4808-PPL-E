<?php

declare(strict_types=1);

namespace Tests\Feature\Modul5;

use App\Models\User;
use App\Modules\Pembayaran\Enums\StatusInvoice;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Enums\StatusTask;
use App\Modules\Proyek\Models\Milestone;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Models\Submission;
use App\Modules\Shared\Enums\Role;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TinjauanMilestoneTest extends TestCase
{
    use RefreshDatabase;

    private const KRITERIA = 'Harga dan nama menu terbaca pada layar ponsel.';

    private User $klien;

    private User $freelancer;

    private Proyek $proyek;

    private Milestone $task;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->klien = User::factory()->create(['role' => Role::KLIEN]);
        $this->freelancer = User::factory()->create(['role' => Role::FREELANCER]);
        $this->proyek = Proyek::create([
            'klien_profile_id' => $this->klien->klienProfile()->create(['nama_organisasi' => 'Warung Uji'])->id,
            'freelancer_profile_id' => $this->freelancer->freelancerProfile()->create([])->id,
            'status' => StatusProyek::BERJALAN,
            'harga_disepakati' => '1000000.00',
        ]);
        $this->task = $this->proyek->milestones()->create([
            'judul' => 'Desain menu digital',
            'kriteria_penerimaan' => self::KRITERIA,
            'panduan_bukti' => 'Pratinjau gambar menu pada layar ponsel.',
            'bobot_nominal' => '400000.00',
            'deadline' => now()->addWeek(),
            'status' => StatusTask::DONE,
        ]);
    }

    public function test_klien_meninjau_desain_per_versi_tanpa_mengubah_progres_atau_dana(): void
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

        $awal = $this->kirim('menu-v1');
        $url = route('proyek.show', $this->proyek);
        $this->actingAs($this->klien)->get($url)->assertInertia(fn (Assert $page) => $page
            ->where('can.tinjau_bukti', true)
            ->where('proyek.milestones.0.kriteria_penerimaan', self::KRITERIA)
            ->where('proyek.milestones.0.panduan_bukti', 'Pratinjau gambar menu pada layar ponsel.')
            ->where('proyek.milestones.0.bukti.0.diterima_klien_pada', null));

        $this->post($this->aksi('perbaikan', $awal), ['umpan_balik_klien' => 'Harga sulit dibaca di ponsel.'])
            ->assertSessionHasNoErrors();
        $this->post($this->aksi('terima', $awal), ['kriteria_diperiksa' => true])
            ->assertSessionHasErrors('kriteria_diperiksa');
        $this->assertSame(StatusTask::PERLU_PERBAIKAN, $this->task->fresh()->status);

        $baru = $this->kirim('menu-v2');
        $terima = $this->aksi('terima', $baru);
        $this->actingAs($this->klien)->post($terima, ['kriteria_diperiksa' => false])->assertSessionHasErrors('kriteria_diperiksa');
        $this->assertNull($baru->fresh()->diterima_klien_pada);
        $this->post($terima, ['kriteria_diperiksa' => true])->assertSessionHasNoErrors();
        $diterima = $baru->fresh()->diterima_klien_pada->toIso8601String();
        $this->post($terima, ['kriteria_diperiksa' => true])->assertSessionHasErrors('kriteria_diperiksa');
        $this->post($this->aksi('perbaikan', $baru), ['umpan_balik_klien' => 'Jangan timpa keputusan.'])
            ->assertSessionHasErrors('umpan_balik_klien');

        $this->get($url)->assertInertia(fn (Assert $page) => $page
            ->where('proyek.milestones.0.bukti.0.diterima_klien_pada', $diterima)
            ->where('proyek.milestones.0.bukti.0.umpan_balik_klien', null)
            ->where('proyek.milestones.0.bukti.1.umpan_balik_klien', 'Harga sulit dibaca di ponsel.'));
        $terbaru = $this->kirim('menu-v3');
        $this->assertNull($terbaru->diterima_klien_pada);
        $this->assertSame($diterima, $baru->fresh()->diterima_klien_pada->toIso8601String());
        $this->assertSame(StatusTask::PERLU_PERBAIKAN, $this->task->fresh()->status);
        $this->assertSame('400000.00', $this->task->fresh()->bobot_nominal);
        $this->assertSame(StatusProyek::BERJALAN, $this->proyek->fresh()->status);
        $this->assertSame(StatusInvoice::DANA_DITAHAN, $invoice->fresh()->status);
        $this->assertDatabaseCount('mutasi_dompet', 0);
        $this->assertDatabaseHas('log_aktivitas', ['aksi' => 'TERIMA_BUKTI_KERJA', 'entitas_id' => $baru->id, 'user_id' => $this->klien->id]);
        $this->assertSame(1, DB::table('log_aktivitas')->where('aksi', 'TERIMA_BUKTI_KERJA')->count());
    }

    public function test_penerimaan_menolak_pihak_lain_bukti_lama_dan_proyek_nonaktif(): void
    {
        $lama = $this->kirim('menu-v1');
        $baru = $this->kirim('menu-v2');
        $url = $this->aksi('terima', $baru);

        foreach ([$this->freelancer, User::factory()->create(['role' => Role::ADMIN]), User::factory()->create(['role' => Role::KLIEN])] as $pihakLain) {
            $this->actingAs($pihakLain)->post($url, ['kriteria_diperiksa' => true])->assertForbidden();
        }

        $this->actingAs($this->klien)->post($this->aksi('terima', $lama), ['kriteria_diperiksa' => true])
            ->assertSessionHasErrors('kriteria_diperiksa');
        $taskLain = $this->task->replicate();
        $taskLain->save();
        $this->post(route('proyek.bukti.terima', [$this->proyek, $taskLain, $baru]), ['kriteria_diperiksa' => true])
            ->assertNotFound();

        $this->proyek->update(['status' => StatusProyek::SELESAI]);
        $this->post($url, ['kriteria_diperiksa' => true])->assertSessionHasErrors('proyek');
        $this->assertNull($baru->fresh()->diterima_klien_pada);
    }

    private function kirim(string $versi): Submission
    {
        $this->actingAs($this->freelancer)->post(route('proyek.bukti.store', [$this->proyek, $this->task]), [
            'tautan' => 'https://example.test/'.$versi,
        ])->assertSessionHasNoErrors();

        return $this->task->submissions()->latest('id')->firstOrFail();
    }

    private function aksi(string $aksi, Submission $bukti): string
    {
        return route('proyek.bukti.'.$aksi, [$this->proyek, $this->task, $bukti]);
    }
}
