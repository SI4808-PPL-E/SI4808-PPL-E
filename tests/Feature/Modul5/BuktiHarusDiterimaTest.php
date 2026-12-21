<?php

declare(strict_types=1);

namespace Tests\Feature\Modul5;

use App\Models\User;
use App\Modules\Pembayaran\Enums\StatusInvoice;
use App\Modules\Pembayaran\Models\Dompet;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Enums\StatusTask;
use App\Modules\Proyek\Models\Milestone;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Models\Submission;
use App\Modules\Shared\Enums\Role;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Penghalang penyelesaian proyek (M5-02): bukti kerja terbaru setiap milestone wajib
 * sudah diterima Klien dan tidak boleh sedang menunggu perbaikan.
 *
 * Catatan fixture: kolom `diterima_klien_pada` tidak ada di Submission::$fillable
 * (app/Modules/Proyek/Models/Submission.php), jadi nilainya diisi lewat properti
 * seperti yang dilakukan SubmissionService, bukan lewat mass assignment.
 */
class BuktiHarusDiterimaTest extends TestCase
{
    use RefreshDatabase;

    private User $klien;

    private User $freelancer;

    private Proyek $proyek;

    private Milestone $task;

    private Submission $bukti;

    private Invoice $invoice;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();

        $this->klien = User::factory()->create(['role' => Role::KLIEN]);
        $this->freelancer = User::factory()->create(['role' => Role::FREELANCER]);
        $klienProfile = KlienProfile::create([
            'user_id' => $this->klien->id,
            'nama_organisasi' => 'Klien Bukti',
        ]);
        $freelancerProfile = FreelancerProfile::create(['user_id' => $this->freelancer->id]);

        $this->proyek = Proyek::create([
            'klien_profile_id' => $klienProfile->id,
            'freelancer_profile_id' => $freelancerProfile->id,
            'status' => StatusProyek::BERJALAN,
            'harga_disepakati' => '1000000.00',
        ]);
        $this->task = Milestone::create([
            'proyek_id' => $this->proyek->id,
            'judul' => 'Hasil akhir',
            'bobot_nominal' => '1000000.00',
            'deadline' => now()->addWeek(),
            'status' => StatusTask::DONE,
        ]);
        $this->bukti = $this->task->submissions()->create(['tautan' => 'https://example.test/hasil']);
        $this->invoice = Invoice::create([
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
        Dompet::create(['freelancer_profile_id' => $freelancerProfile->id, 'saldo' => '0.00']);
    }

    public function test_penyelesaian_ditolak_sampai_bukti_terbaru_diterima_klien(): void
    {
        $this->assertNull($this->bukti->fresh()->diterima_klien_pada);

        $this->konfirmasi()->assertSessionHasErrors([
            'proyek' => 'Terima bukti kerja terbaru setiap milestone sebelum mengonfirmasi penyelesaian.',
        ]);

        $this->assertSame(StatusProyek::BERJALAN, $this->proyek->fresh()->status);
        $this->assertNull($this->proyek->fresh()->tgl_selesai);
        $this->assertSame(StatusInvoice::DANA_DITAHAN, $this->invoice->fresh()->status);
        $this->assertDatabaseCount('mutasi_dompet', 0);
        $this->assertDatabaseHas('dompet', ['saldo' => '0.00']);
        $this->assertDatabaseMissing('log_aktivitas', ['aksi' => 'KONFIRMASI_PENYELESAIAN_PROYEK']);

        // Klien menerima bukti kerja terbaru (kolom tidak mass-assignable, isi lewat properti).
        $diterima = $this->bukti->fresh();
        $diterima->diterima_klien_pada = now();
        $diterima->save();

        $this->konfirmasi()
            ->assertRedirect(route('proyek.show', $this->proyek))
            ->assertSessionHasNoErrors();

        $this->assertSame(StatusProyek::SELESAI, $this->proyek->fresh()->status);
        $this->assertNotNull($this->proyek->fresh()->tgl_selesai);
        $this->assertSame(StatusInvoice::DILEPAS, $this->invoice->fresh()->status);
        $this->assertDatabaseHas('dompet', ['saldo' => '950000.00']);
        $this->assertDatabaseCount('mutasi_dompet', 1);
        $this->assertDatabaseHas('log_aktivitas', [
            'aksi' => 'KONFIRMASI_PENYELESAIAN_PROYEK',
            'user_id' => $this->klien->id,
        ]);
    }

    public function test_umpan_balik_klien_pada_bukti_terbaru_tetap_menahan_penyelesaian(): void
    {
        $this->bukti->forceFill(['diterima_klien_pada' => now()])->save();
        $this->task->submissions()->create([
            'tautan' => 'https://example.test/hasil-revisi',
            'umpan_balik_klien' => 'Perbaiki tata letak laporan.',
        ]);

        $this->konfirmasi()->assertSessionHasErrors([
            'proyek' => 'Masih ada permintaan perbaikan yang menunggu bukti pengganti.',
        ]);

        $this->assertSame(StatusProyek::BERJALAN, $this->proyek->fresh()->status);
        $this->assertSame(StatusInvoice::DANA_DITAHAN, $this->invoice->fresh()->status);
        $this->assertDatabaseCount('mutasi_dompet', 0);

        // Bukti pengganti yang sudah diterima Klien membuka kembali penyelesaian.
        $pengganti = $this->task->submissions()->create(['tautan' => 'https://example.test/hasil-final']);
        $pengganti->forceFill(['diterima_klien_pada' => now()])->save();

        $this->konfirmasi()->assertSessionHasNoErrors();
        $this->assertSame(StatusProyek::SELESAI, $this->proyek->fresh()->status);
        $this->assertSame(StatusInvoice::DILEPAS, $this->invoice->fresh()->status);
    }

    private function konfirmasi()
    {
        return $this->actingAs($this->klien)
            ->post(route('proyek.selesai', $this->proyek), ['konfirmasi' => true]);
    }
}
