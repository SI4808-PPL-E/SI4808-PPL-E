<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Services;

use App\Modules\Proyek\Enums\StatusTask;
use App\Modules\Proyek\Models\Milestone;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Models\Submission;
use App\Modules\Shared\Services\LogAktivitasService;
use App\Modules\Shared\Services\PrivateFileCleanupService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Throwable;

class SubmissionService
{
    public function __construct(
        private LogAktivitasService $audit,
        private PrivateFileCleanupService $cleanup,
    ) {}

    /**
     * @param  array{berkas?: UploadedFile|null, tautan?: string|null, catatan_freelancer?: string|null}  $data
     */
    public function kirim(Proyek $proyek, Milestone $milestone, array $data, int $userId): void
    {
        $this->pastikanBerjalan($proyek);

        $berkas = $data['berkas'] ?? null;
        $path = null;

        try {
            if ($berkas !== null) {
                // Tentukan jalur sebelum menulis agar kegagalan parsial dapat dibersihkan.
                $nama = Str::uuid().'.'.$berkas->extension();
                $path = 'bukti-kerja/'.$nama;
                $this->simpanBerkas($berkas, $nama);
            }

            DB::transaction(function () use ($proyek, $milestone, $data, $userId, $path): void {
                $task = $this->kunciTask($proyek, $milestone);
                $submission = $task->submissions()->create([
                    'file_path' => $path,
                    'tautan' => $data['tautan'] ?? null,
                    'catatan_freelancer' => $data['catatan_freelancer'] ?? null,
                ]);

                $this->audit->catat($userId, 'KIRIM_BUKTI_KERJA', $submission, null, [
                    'milestone_id' => $task->id,
                    'memiliki_berkas' => $path !== null,
                    'memiliki_tautan' => $submission->tautan !== null,
                ]);
            });
        } catch (Throwable $error) {
            if ($path !== null) {
                try {
                    $this->cleanup->process($this->cleanup->enqueue($path));
                } catch (Throwable $cleanupError) {
                    Log::error('Cleanup berkas bukti kerja gagal.', [
                        'proyek_id' => $proyek->getKey(),
                        'milestone_id' => $milestone->getKey(),
                        'file_path' => $path,
                        'exception' => $cleanupError,
                    ]);
                }
            }

            throw $error;
        }
    }

    private function simpanBerkas(UploadedFile $berkas, string $nama): void
    {
        try {
            if (Storage::disk('local')->putFileAs('bukti-kerja', $berkas, $nama) === false) {
                throw new RuntimeException('Storage menolak penulisan berkas bukti kerja.');
            }
        } catch (Throwable $error) {
            report($error);

            throw ValidationException::withMessages([
                'berkas' => 'Bukti kerja belum tersimpan. Silakan coba unggah lagi.',
            ]);
        }
    }

    public function mintaPerbaikan(Proyek $proyek, Milestone $milestone, Submission $submission, string $umpanBalik, int $userId): void
    {
        DB::transaction(function () use ($proyek, $milestone, $submission, $umpanBalik, $userId): void {
            $task = $this->kunciTask($proyek, $milestone);
            $buktiTerbaru = $task->submissions()->latest('id')->firstOrFail();

            if (! $buktiTerbaru->is($submission) || $buktiTerbaru->umpan_balik_klien !== null) {
                throw ValidationException::withMessages([
                    'umpan_balik_klien' => 'Bukti ini sudah ditinjau atau bukan kiriman terbaru.',
                ]);
            }

            $statusLama = $task->status->value;
            $buktiTerbaru->update(['umpan_balik_klien' => $umpanBalik]);
            $task->update(['status' => StatusTask::PERLU_PERBAIKAN]);

            $this->audit->catat($userId, 'MINTA_PERBAIKAN_BUKTI_KERJA', $buktiTerbaru, [
                'status_task' => $statusLama,
                'umpan_balik_klien' => null,
            ], [
                'status_task' => StatusTask::PERLU_PERBAIKAN->value,
                'umpan_balik_klien' => $umpanBalik,
            ]);
        });
    }

    private function kunciTask(Proyek $proyek, Milestone $milestone): Milestone
    {
        $terkunci = Proyek::query()->lockForUpdate()->findOrFail($proyek->getKey());
        $this->pastikanBerjalan($terkunci);

        return $terkunci->milestones()->findOrFail($milestone->getKey());
    }

    private function pastikanBerjalan(Proyek $proyek): void
    {
        if (! $proyek->isBerjalan()) {
            throw ValidationException::withMessages([
                'proyek' => 'Bukti kerja hanya dapat dikirim atau ditinjau saat proyek berstatus Berjalan.',
            ]);
        }
    }
}
