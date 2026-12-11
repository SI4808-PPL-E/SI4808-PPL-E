<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Services;

use App\Modules\Proyek\Enums\StatusTask;
use App\Modules\Proyek\Models\Milestone;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Models\Submission;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Throwable;

class SubmissionService
{
    public function __construct(private LogAktivitasService $audit) {}

    /**
     * @param  array{berkas?: UploadedFile|null, tautan?: string|null, catatan_freelancer?: string|null}  $data
     */
    public function kirim(Proyek $proyek, Milestone $milestone, array $data, int $userId): void
    {
        $this->pastikanBerjalan($proyek);

        $disk = Storage::disk('local');
        $berkas = $data['berkas'] ?? null;
        $path = null;

        if ($berkas !== null) {
            $path = $disk->putFile('bukti-kerja', $berkas);

            if ($path === false) {
                throw ValidationException::withMessages([
                    'berkas' => 'Berkas belum tersimpan. Silakan coba unggah lagi.',
                ]);
            }
        }

        try {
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
                $disk->delete($path);
            }

            throw $error;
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
