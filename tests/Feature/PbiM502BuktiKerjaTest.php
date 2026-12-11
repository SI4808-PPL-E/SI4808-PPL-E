<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Enums\StatusTask;
use App\Modules\Proyek\Models\Milestone;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Models\Submission;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\PrivateFileDeletion;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Mockery;
use RuntimeException;
use Tests\TestCase;

class PbiM502BuktiKerjaTest extends TestCase
{
    use RefreshDatabase;

    private User $klien;

    private User $freelancer;

    private Proyek $proyek;

    private Milestone $task;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('local');
        $this->klien = User::factory()->create(['role' => Role::KLIEN]);
        $this->freelancer = User::factory()->create(['role' => Role::FREELANCER]);
        $klienProfile = KlienProfile::create(['user_id' => $this->klien->id, 'nama_organisasi' => 'Studio Uji']);
        $freelancerProfile = FreelancerProfile::create(['user_id' => $this->freelancer->id]);
        $this->proyek = Proyek::create([
            'klien_profile_id' => $klienProfile->id,
            'freelancer_profile_id' => $freelancerProfile->id,
            'status' => StatusProyek::BERJALAN,
            'harga_disepakati' => '1500000.00',
        ]);
        $this->task = $this->buatTask($this->proyek);
    }

    public function test_freelancer_mengirim_berkas_privat_dan_klien_mengunduhnya(): void
    {
        $this->actingAs($this->freelancer)
            ->post($this->simpanUrl(), [
                'berkas' => UploadedFile::fake()->create('laporan.pdf', 16, 'application/pdf'),
                'catatan_freelancer' => 'Draf laporan.',
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $bukti = $this->task->submissions()->sole();
        Storage::disk('local')->assertExists($bukti->file_path);
        $this->assertSame(StatusTask::TODO, $this->task->fresh()->status);
        $this->assertDatabaseHas('log_aktivitas', [
            'aksi' => 'KIRIM_BUKTI_KERJA',
            'entitas_id' => $bukti->id,
            'user_id' => $this->freelancer->id,
        ]);

        $url = route('proyek.bukti.download', [$this->proyek, $this->task, $bukti]);
        $this->actingAs($this->klien)->get($url)->assertDownload('bukti-kerja-'.$bukti->id.'.pdf');
        $this->get(route('proyek.show', $this->proyek))->assertInertia(fn (Assert $page) => $page
            ->where('proyek.milestones.0.bukti.0.unduh_url', $url)
            ->where('proyek.milestones.0.bukti.0.catatan_freelancer', 'Draf laporan.')
            ->missing('proyek.milestones.0.bukti.0.file_path'));
    }

    public function test_bukti_memerlukan_berkas_valid_atau_tautan_http(): void
    {
        $this->actingAs($this->freelancer)
            ->post($this->simpanUrl(), [])->assertSessionHasErrors('berkas');
        $this->post($this->simpanUrl(), ['tautan' => 'ftp://example.org/laporan'])->assertSessionHasErrors('tautan');
        $this->post($this->simpanUrl(), [
            'berkas' => UploadedFile::fake()->create('laporan.txt', 16, 'text/plain'),
        ])->assertSessionHasErrors('berkas');
        $this->post($this->simpanUrl(), [
            'berkas' => UploadedFile::fake()->create('laporan.pdf', 5121, 'application/pdf'),
        ])->assertSessionHasErrors('berkas');

        $this->assertDatabaseEmpty('submission');
        $this->assertSame([], Storage::disk('local')->allFiles());
    }

    public function test_umpan_balik_wajib_dan_pengiriman_ulang_mempertahankan_riwayat(): void
    {
        $awal = $this->buatBukti();
        $url = route('proyek.bukti.perbaikan', [$this->proyek, $this->task, $awal]);

        $this->task->update(['status' => StatusTask::DONE]);
        $this->actingAs($this->klien)->post($url, ['umpan_balik_klien' => '   '])
            ->assertSessionHasErrors('umpan_balik_klien');
        $this->assertSame(StatusTask::DONE, $this->task->fresh()->status);

        $this->post($url, ['umpan_balik_klien' => 'Lengkapi lampiran laporan.'])->assertSessionHasNoErrors();
        $this->assertSame(StatusTask::PERLU_PERBAIKAN, $this->task->fresh()->status);
        $this->assertDatabaseHas('log_aktivitas', [
            'aksi' => 'MINTA_PERBAIKAN_BUKTI_KERJA',
            'entitas_id' => $awal->id,
            'user_id' => $this->klien->id,
        ]);

        $this->actingAs($this->freelancer)->post($this->simpanUrl(), [
            'tautan' => 'https://example.org/laporan-v2',
        ])->assertSessionHasNoErrors();

        $this->actingAs($this->klien)->post($url, ['umpan_balik_klien' => 'Tidak boleh menimpa.'])
            ->assertSessionHasErrors('umpan_balik_klien');
        $this->assertSame('Lengkapi lampiran laporan.', $awal->fresh()->umpan_balik_klien);
        $this->assertDatabaseCount('submission', 2);
        $this->get(route('proyek.show', $this->proyek))->assertInertia(fn (Assert $page) => $page
            ->where('proyek.milestones.0.bukti.0.tautan', 'https://example.org/laporan-v2')
            ->where('proyek.milestones.0.bukti.1.id', $awal->id));
    }

    public function test_pihak_lain_dan_admin_tidak_menerima_payload_atau_berkas_bukti(): void
    {
        $bukti = $this->buatBukti();
        $url = route('proyek.bukti.download', [$this->proyek, $this->task, $bukti]);
        $admin = User::factory()->create(['role' => Role::ADMIN]);
        $freelancerLain = User::factory()->create(['role' => Role::FREELANCER]);

        $this->actingAs($freelancerLain)->post($this->simpanUrl(), ['tautan' => 'https://example.org'])->assertForbidden();
        $this->get($url)->assertForbidden();
        $this->actingAs($admin)->get($url)->assertForbidden();
        $this->get(route('proyek.show', $this->proyek))->assertInertia(fn (Assert $page) => $page
            ->where('can.lihat_bukti', false)
            ->where('proyek.milestones.0.bukti', []));

        $this->actingAs($this->klien)->post($this->simpanUrl(), ['tautan' => 'https://example.org'])->assertForbidden();
        $this->actingAs($this->freelancer)->post(
            route('proyek.bukti.perbaikan', [$this->proyek, $this->task, $bukti]),
            ['umpan_balik_klien' => 'Bukan Klien.']
        )->assertForbidden();
    }

    public function test_binding_menolak_milestone_dan_bukti_dari_induk_lain(): void
    {
        $proyekLain = $this->proyek->replicate();
        $proyekLain->save();
        $taskLain = $this->buatTask($proyekLain);
        $bukti = $this->buatBukti();

        $this->actingAs($this->freelancer)->post(
            route('proyek.bukti.store', [$this->proyek, $taskLain]),
            ['tautan' => 'https://example.org']
        )->assertNotFound();
        $this->actingAs($this->klien)->get(
            route('proyek.bukti.download', [$proyekLain, $taskLain, $bukti])
        )->assertNotFound();
        $this->post(
            route('proyek.bukti.perbaikan', [$proyekLain, $taskLain, $bukti]),
            ['umpan_balik_klien' => 'Lintas task.']
        )->assertNotFound();
    }

    public function test_proyek_selesai_hanya_memperbolehkan_membaca_riwayat(): void
    {
        $bukti = $this->buatBukti();
        $this->proyek->update(['status' => StatusProyek::SELESAI]);

        $this->actingAs($this->freelancer)->post($this->simpanUrl(), [
            'tautan' => 'https://example.org/baru',
        ])->assertSessionHasErrors('proyek');
        $this->actingAs($this->klien)->post(
            route('proyek.bukti.perbaikan', [$this->proyek, $this->task, $bukti]),
            ['umpan_balik_klien' => 'Proyek sudah selesai.']
        )->assertSessionHasErrors('proyek');
        $this->get(route('proyek.bukti.download', [$this->proyek, $this->task, $bukti]))->assertDownload();
    }

    public function test_bukti_mencegah_penghapusan_milestone_dan_cascade_proyek(): void
    {
        $bukti = $this->buatBukti();

        $this->actingAs($this->klien)->delete(route('proyek.milestone.destroy', [$this->proyek, $this->task]))
            ->assertSessionHasErrors('milestone');

        foreach ([$this->task, $this->proyek] as $entitas) {
            try {
                DB::transaction(fn () => $entitas->delete());
                $this->fail('FK harus mencegah penghapusan entitas yang memiliki bukti.');
            } catch (QueryException $error) {
                $this->assertContains($error->getCode(), ['23000', '23001', '23503']);
            }
        }

        $this->assertModelExists($bukti);
        Storage::disk('local')->assertExists($bukti->file_path);
    }

    public function test_gagal_mencatat_audit_menggulung_balik_bukti_dan_membersihkan_berkas_baru(): void
    {
        $this->mock(LogAktivitasService::class)
            ->shouldReceive('catat')->once()->andThrow(new RuntimeException('Audit tidak tersedia.'));

        $this->actingAs($this->freelancer)->post($this->simpanUrl(), [
            'berkas' => UploadedFile::fake()->create('laporan.pdf', 16, 'application/pdf'),
        ])->assertServerError();

        $this->assertDatabaseEmpty('submission');
        $this->assertSame([], Storage::disk('local')->allFiles());
    }

    public function test_audit_gagal_dan_berkas_baru_yang_gagal_dihapus_dibersihkan_lewat_retry(): void
    {
        $lama = $this->buatBukti();
        $disk = Storage::disk('local');
        $gagalHapus = Mockery::mock($disk);
        $gagalHapus->shouldReceive('delete')->once()->withArgs(fn (string $path): bool => $path !== $lama->file_path)->andReturn(false);
        Storage::set('local', $gagalHapus);
        Log::spy();
        $audit = app(LogAktivitasService::class);
        $error = new RuntimeException('Injeksi audit bukti kerja.');
        $this->mock(LogAktivitasService::class)->shouldReceive('catat')->once()
            ->andReturnUsing(function (...$args) use ($audit, $error): never {
                $audit->catat(...$args);

                throw $error;
            });

        $this->actingAs($this->freelancer)->post($this->simpanUrl(), [
            'berkas' => UploadedFile::fake()->create('laporan.pdf', 16, 'application/pdf'),
        ])->assertServerError();

        $this->assertDatabaseCount('submission', 1);
        $this->assertDatabaseMissing('log_aktivitas', ['aksi' => 'KIRIM_BUKTI_KERJA']);
        $antrean = PrivateFileDeletion::query()->sole();
        $this->assertSame('local', $antrean->disk);
        $this->assertEquals(1, $antrean->attempts);
        $this->assertStringContainsString('Storage menolak penghapusan', $antrean->last_error);
        $disk->assertExists([$lama->file_path, $antrean->file_path]);
        $this->assertCount(2, $disk->allFiles());
        Log::shouldHaveReceived('error')->withArgs(fn ($message, $context) => ($context['exception'] ?? null) === $error);
        Log::shouldHaveReceived('error')->withArgs(fn ($message, $context) => $message === 'Cleanup berkas bukti kerja gagal.'
            && $context['file_path'] === $antrean->file_path);

        Storage::set('local', $disk);
        $unduh = route('proyek.bukti.download', [$this->proyek, $this->task, $lama]);
        $this->actingAs($this->klien)->get($unduh)->assertDownload();
        $this->actingAs($this->freelancer)->get($unduh)->assertDownload();
        $this->artisan('storage:retry-private-file-cleanup')
            ->expectsOutput('Cleanup mencoba 1 berkas tertunda.')
            ->assertExitCode(0);
        $disk->assertMissing($antrean->file_path);
        $this->assertSame([$lama->file_path], $disk->allFiles());
        $this->assertDatabaseEmpty('private_file_deletions');
        $this->get($unduh)->assertDownload();
    }

    public function test_storage_yang_menulis_sebelum_mengembalikan_false_dibersihkan_dan_unggah_bisa_diulang(): void
    {
        $lama = $this->buatBukti();
        $disk = Storage::disk('local');
        $gagalTulis = Mockery::mock($disk);
        $gagalTulis->shouldReceive('putFileAs')->once()->andReturnUsing(function (...$args) use ($disk): bool {
            $this->assertIsString($disk->putFileAs(...$args));

            return false;
        });
        Storage::set('local', $gagalTulis);

        $this->actingAs($this->freelancer)->from(route('proyek.show', $this->proyek))->post($this->simpanUrl(), [
            'berkas' => UploadedFile::fake()->create('laporan.pdf', 16, 'application/pdf'),
        ])->assertRedirect(route('proyek.show', $this->proyek))
            ->assertSessionHasErrors(['berkas' => 'Bukti kerja belum tersimpan. Silakan coba unggah lagi.'])
            ->assertSessionMissing('success');
        $this->assertSame([$lama->file_path], $disk->allFiles());
        $this->assertDatabaseCount('submission', 1);
        $this->assertDatabaseEmpty('private_file_deletions');
        $this->assertDatabaseMissing('log_aktivitas', ['aksi' => 'KIRIM_BUKTI_KERJA']);

        Storage::set('local', $disk);
        $this->post($this->simpanUrl(), [
            'berkas' => UploadedFile::fake()->create('laporan.pdf', 16, 'application/pdf'),
        ])->assertSessionHasNoErrors()->assertSessionHas('success');
        $this->assertDatabaseCount('submission', 2);
        $this->assertCount(2, $disk->allFiles());
        $this->assertDatabaseHas('log_aktivitas', ['aksi' => 'KIRIM_BUKTI_KERJA']);
    }

    public function test_gagal_menyimpan_metadata_hanya_membersihkan_berkas_baru(): void
    {
        $lama = $this->buatBukti();
        Event::listen('eloquent.creating: '.Submission::class, static function (): never {
            throw new RuntimeException('Injeksi penulisan metadata bukti kerja.');
        });

        $this->actingAs($this->freelancer)->post($this->simpanUrl(), [
            'berkas' => UploadedFile::fake()->create('laporan.pdf', 16, 'application/pdf'),
        ])->assertServerError();

        $this->assertModelExists($lama);
        $this->assertDatabaseCount('submission', 1);
        $this->assertDatabaseEmpty('private_file_deletions');
        $this->assertDatabaseMissing('log_aktivitas', ['aksi' => 'KIRIM_BUKTI_KERJA']);
        $this->assertSame([$lama->file_path], Storage::disk('local')->allFiles());
    }

    private function buatBukti(): Submission
    {
        Storage::disk('local')->put('bukti-kerja/fixture.pdf', '%PDF-1.4');

        return $this->task->submissions()->create(['file_path' => 'bukti-kerja/fixture.pdf']);
    }

    private function buatTask(Proyek $proyek): Milestone
    {
        return $proyek->milestones()->create([
            'judul' => 'Laporan pengujian',
            'bobot_nominal' => '100000.00',
            'deadline' => now()->addWeek(),
            'status' => StatusTask::TODO,
        ]);
    }

    private function simpanUrl(): string
    {
        return route('proyek.bukti.store', [$this->proyek, $this->task]);
    }
}
