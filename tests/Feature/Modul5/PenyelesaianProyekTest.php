<?php

declare(strict_types=1);

namespace Tests\Feature\Modul5;

use App\Models\User;
use App\Modules\Kendala\Models\LaporanKendala;
use App\Modules\Pembayaran\Enums\StatusInvoice;
use App\Modules\Pembayaran\Models\Dompet;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Enums\StatusTask;
use App\Modules\Proyek\Models\Milestone;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PenyelesaianProyekTest extends TestCase
{
    use RefreshDatabase;

    private User $klien;

    private User $freelancer;

    private Proyek $proyek;

    private Milestone $task;

    private Invoice $invoice;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->klien = User::factory()->create(['role' => Role::KLIEN]);
        $this->freelancer = User::factory()->create(['role' => Role::FREELANCER]);
        $klienProfile = KlienProfile::create(['user_id' => $this->klien->id, 'nama_organisasi' => 'Klien Uji']);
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
        $submission = $this->task->submissions()->create(['tautan' => 'https://example.test/hasil']);
        $submission->diterima_klien_pada = now();
        $submission->save();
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

    public function test_klien_menyelesaikan_proyek_dan_dana_hanya_dikredit_satu_kali(): void
    {
        $this->konfirmasi()->assertRedirect(route('proyek.show', $this->proyek))->assertSessionHasNoErrors();
        $this->assertSame(StatusProyek::SELESAI, $this->proyek->fresh()->status);
        $this->assertSame(StatusInvoice::DILEPAS, $this->invoice->fresh()->status);
        $this->assertDatabaseHas('dompet', ['saldo' => '950000.00']);
        $this->assertDatabaseHas('mutasi_dompet', ['invoice_id' => $this->invoice->id, 'nominal' => '950000.00']);
        $this->assertDatabaseHas('log_aktivitas', ['aksi' => 'KONFIRMASI_PENYELESAIAN_PROYEK', 'user_id' => $this->klien->id]);

        $this->konfirmasi()->assertSessionHasErrors('proyek');
        $this->assertDatabaseCount('mutasi_dompet', 1);
        $this->assertDatabaseHas('dompet', ['saldo' => '950000.00']);
    }

    public function test_hanya_klien_pemilik_yang_dapat_menyelesaikan(): void
    {
        $this->actingAs($this->freelancer)->post($this->url(), ['konfirmasi' => true])->assertForbidden();
        $lain = User::factory()->create(['role' => Role::KLIEN]);
        $this->actingAs($lain)->post($this->url(), ['konfirmasi' => true])->assertForbidden();
        $this->assertSame(StatusProyek::BERJALAN, $this->proyek->fresh()->status);
    }

    public function test_konfirmasi_eksplisit_dan_dana_ditahan_wajib_sebelum_penyelesaian(): void
    {
        $this->actingAs($this->klien)->post($this->url(), ['konfirmasi' => false])
            ->assertSessionHasErrors('konfirmasi');

        $this->invoice->update(['status' => StatusInvoice::DIKEMBALIKAN]);
        $this->konfirmasi()->assertSessionHasErrors('tagihan');

        $this->assertSame(StatusProyek::BERJALAN, $this->proyek->fresh()->status);
        $this->assertSame(StatusInvoice::DIKEMBALIKAN, $this->invoice->fresh()->status);
        $this->assertDatabaseCount('mutasi_dompet', 0);
    }

    public function test_workspace_menampilkan_penghalang_dan_tidak_menggantikan_validasi_submit(): void
    {
        $this->actingAs($this->klien)->get(route('proyek.show', $this->proyek))
            ->assertInertia(fn (Assert $page) => $page->where('penghalangPenyelesaian', null));

        $this->task->update(['status' => StatusTask::TODO]);

        $this->konfirmasi()->assertSessionHasErrors('proyek');
        $this->get(route('proyek.show', $this->proyek))
            ->assertInertia(fn (Assert $page) => $page
                ->where('penghalangPenyelesaian', 'Setiap milestone harus berstatus Done dan memiliki bukti kerja.'));
        $this->assertSame(StatusInvoice::DANA_DITAHAN, $this->invoice->fresh()->status);
    }

    public function test_workspace_hanya_memberikan_penghalang_escrow_kepada_klien_pemilik(): void
    {
        $this->invoice->update(['status' => StatusInvoice::BELUM_DIBAYAR]);
        $url = route('proyek.show', $this->proyek);

        $this->actingAs($this->klien)->get($url)
            ->assertInertia(fn (Assert $page) => $page
                ->where('penghalangPenyelesaian', fn ($pesan) => is_string($pesan) && str_contains($pesan, 'tidak dapat dilepas')));
        $this->actingAs($this->freelancer)->get($url)
            ->assertInertia(fn (Assert $page) => $page->where('penghalangPenyelesaian', null));
    }

    public function test_proyek_tanpa_task_tanpa_bukti_atau_dengan_revisi_ditolak(): void
    {
        $this->task->submissions()->delete();
        $this->konfirmasi()->assertSessionHasErrors('proyek');
        $this->task->submissions()->create(['tautan' => 'https://example.test/hasil', 'umpan_balik_klien' => 'Perbaiki hasil.']);
        $this->konfirmasi()->assertSessionHasErrors('proyek');
        $this->task->update(['status' => StatusTask::PERLU_PERBAIKAN]);
        $this->task->latestSubmission()->update(['umpan_balik_klien' => null]);
        $this->konfirmasi()->assertSessionHasErrors('proyek');
        $this->task->submissions()->delete();
        $this->task->delete();
        $this->konfirmasi()->assertSessionHasErrors('proyek');
        $this->assertSame(StatusProyek::BERJALAN, $this->proyek->fresh()->status);
        $this->assertSame(StatusInvoice::DANA_DITAHAN, $this->invoice->fresh()->status);
        $this->assertDatabaseCount('mutasi_dompet', 0);
    }

    public function test_laporan_kendala_aktif_menahan_pelepasan_tetapi_laporan_selesai_tidak(): void
    {
        $laporan = LaporanKendala::create([
            'proyek_id' => $this->proyek->id,
            'pelapor_id' => $this->klien->id,
            'kategori' => 'Lainnya',
            'deskripsi' => 'Perlu ditinjau Admin.',
            'status' => 'Diproses',
        ]);
        $this->konfirmasi()->assertSessionHasErrors('proyek');
        $laporan->update(['status' => 'Selesai', 'keputusan' => 'Lanjutkan Proyek', 'tanggapan_admin' => 'Proyek boleh dilanjutkan.']);
        $this->konfirmasi()->assertSessionHasNoErrors();
        $this->assertSame(StatusInvoice::DILEPAS, $this->invoice->fresh()->status);
    }

    public function test_kegagalan_audit_akhir_membatalkan_pelepasan_dana_postgresql(): void
    {
        if (DB::getDriverName() !== 'pgsql') {
            $this->markTestSkipped('Trigger kegagalan khusus PostgreSQL.');
        }

        DB::unprepared(<<<'SQL'
            CREATE FUNCTION ke20_gagal_audit_akhir() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                IF NEW.aksi = 'KONFIRMASI_PENYELESAIAN_PROYEK' THEN
                    RAISE EXCEPTION 'KE-20 rollback pada audit akhir';
                END IF;
                RETURN NEW;
            END; $$;
            CREATE TRIGGER ke20_gagal_audit_akhir BEFORE INSERT ON log_aktivitas
                FOR EACH ROW EXECUTE FUNCTION ke20_gagal_audit_akhir();
        SQL);
        $this->withoutExceptionHandling();

        try {
            $this->konfirmasi();
            $this->fail('Trigger PostgreSQL seharusnya menggagalkan transaksi.');
        } catch (QueryException $exception) {
            $this->assertStringContainsString('KE-20 rollback pada audit akhir', $exception->getMessage());
        }

        $this->assertSame(StatusProyek::BERJALAN, $this->proyek->fresh()->status);
        $this->assertSame(StatusInvoice::DANA_DITAHAN, $this->invoice->fresh()->status);
        $this->assertDatabaseHas('dompet', ['saldo' => '0.00']);
        $this->assertDatabaseCount('mutasi_dompet', 0);
        $this->assertDatabaseCount('log_aktivitas', 0);
    }

    private function konfirmasi()
    {
        return $this->actingAs($this->klien)->post($this->url(), ['konfirmasi' => true]);
    }

    private function url(): string
    {
        return route('proyek.selesai', $this->proyek);
    }
}
