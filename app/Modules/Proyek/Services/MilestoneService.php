<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Services;

use App\Modules\Proyek\Enums\StatusTask;
use App\Modules\Proyek\Models\Milestone;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class MilestoneService
{
    public function __construct(
        protected LogAktivitasService $logAktivitasService
    ) {}

    /**
     * Tambah task baru pada proyek.
     *
     * @param  array{judul: string, bobot_nominal: string|float|int, deadline: string}  $data
     *
     * @throws ValidationException
     */
    public function createTask(Proyek $proyek, array $data): Milestone
    {
        return DB::transaction(function () use ($proyek, $data) {
            /** @var Proyek $lockedProyek */
            $lockedProyek = Proyek::where('id', $proyek->id)->lockForUpdate()->firstOrFail();

            if (! $lockedProyek->isBerjalan()) {
                throw ValidationException::withMessages([
                    'proyek' => 'Task hanya dapat ditambahkan pada proyek yang berstatus Berjalan.',
                ]);
            }

            $currentTotal = (string) $lockedProyek->milestones()->sum('bobot_nominal');
            $newNominal = number_format((float) $data['bobot_nominal'], 2, '.', '');
            $calculatedTotal = bcadd($currentTotal, $newNominal, 2);
            $maxHarga = number_format((float) $lockedProyek->harga_disepakati, 2, '.', '');

            if (bccomp($calculatedTotal, $maxHarga, 2) === 1) {
                throw ValidationException::withMessages([
                    'bobot_nominal' => 'Total alokasi bobot milestone (Rp '.number_format((float) $calculatedTotal, 0, ',', '.').') melebihi nilai kontrak kerja (Rp '.number_format((float) $maxHarga, 0, ',', '.').').',
                ]);
            }

            return $lockedProyek->milestones()->create([
                'judul' => $data['judul'],
                'bobot_nominal' => $newNominal,
                'deadline' => $data['deadline'],
                'status' => StatusTask::TODO,
            ]);
        });
    }

    /**
     * Ubah task yang sudah ada.
     *
     * @param  array{judul: string, bobot_nominal: string|float|int, deadline: string}  $data
     *
     * @throws ValidationException
     */
    public function updateTask(Milestone $milestone, array $data): Milestone
    {
        return DB::transaction(function () use ($milestone, $data) {
            /** @var Proyek $lockedProyek */
            $lockedProyek = Proyek::where('id', $milestone->proyek_id)->lockForUpdate()->firstOrFail();

            if (! $lockedProyek->isBerjalan()) {
                throw ValidationException::withMessages([
                    'proyek' => 'Task hanya dapat diubah pada proyek yang berstatus Berjalan.',
                ]);
            }

            $otherMilestonesSum = (string) $lockedProyek->milestones()
                ->where('id', '!=', $milestone->id)
                ->sum('bobot_nominal');

            $newNominal = number_format((float) $data['bobot_nominal'], 2, '.', '');
            $calculatedTotal = bcadd($otherMilestonesSum, $newNominal, 2);
            $maxHarga = number_format((float) $lockedProyek->harga_disepakati, 2, '.', '');

            if (bccomp($calculatedTotal, $maxHarga, 2) === 1) {
                throw ValidationException::withMessages([
                    'bobot_nominal' => 'Total alokasi bobot milestone (Rp '.number_format((float) $calculatedTotal, 0, ',', '.').') melebihi nilai kontrak kerja (Rp '.number_format((float) $maxHarga, 0, ',', '.').').',
                ]);
            }

            $milestone->update([
                'judul' => $data['judul'],
                'bobot_nominal' => $newNominal,
                'deadline' => $data['deadline'],
            ]);

            return $milestone->fresh();
        });
    }

    /**
     * Hapus task dan catat ke LogAktivitasService (NFR-12).
     *
     * @throws ValidationException
     */
    public function deleteTask(Milestone $milestone, ?int $userId = null): void
    {
        DB::transaction(function () use ($milestone, $userId) {
            $proyek = $milestone->proyek;

            if (! $proyek->isBerjalan()) {
                throw ValidationException::withMessages([
                    'proyek' => 'Task hanya dapat dihapus pada proyek yang berstatus Berjalan.',
                ]);
            }

            // Catat log audit sebelum penghapusan data fisik (NFR-12)
            $this->logAktivitasService->catat(
                userId: $userId,
                aksi: 'HAPUS_TASK_MILESTONE',
                entitas: $milestone,
                dataLama: $milestone->toArray(),
                dataBaru: null
            );

            $milestone->delete();
        });
    }

    /**
     * Tandai task menjadi Done oleh Freelancer.
     *
     * @throws ValidationException
     */
    public function tandaiDone(Milestone $milestone): Milestone
    {
        $proyek = $milestone->proyek;

        if (! $proyek->isBerjalan()) {
            throw ValidationException::withMessages([
                'proyek' => 'Pembaruan progres hanya dapat dilakukan pada proyek yang berstatus Berjalan.',
            ]);
        }

        if (! $milestone->canBeMarkedDone()) {
            throw ValidationException::withMessages([
                'status' => 'Hanya task berstatus To-Do atau Perlu Perbaikan yang dapat ditandai Done.',
            ]);
        }

        $milestone->update([
            'status' => StatusTask::DONE,
        ]);

        return $milestone->fresh();
    }

    /**
     * Memperbarui status progres task di papan Kanban oleh Freelancer.
     *
     * @throws ValidationException
     */
    public function ubahStatus(Milestone $milestone, StatusTask $targetStatus): Milestone
    {
        $proyek = $milestone->proyek;

        if (! $proyek->isBerjalan()) {
            throw ValidationException::withMessages([
                'proyek' => 'Pembaruan progres hanya dapat dilakukan pada proyek yang berstatus Berjalan.',
            ]);
        }

        if ($milestone->isDone()) {
            throw ValidationException::withMessages([
                'status' => 'Task yang sudah Done tidak dapat dipindahkan kembali.',
            ]);
        }

        if ($targetStatus === StatusTask::PERLU_PERBAIKAN) {
            throw ValidationException::withMessages([
                'status' => 'Status Perlu Perbaikan hanya ditetapkan melalui peninjauan Klien.',
            ]);
        }

        $milestone->update([
            'status' => $targetStatus,
        ]);

        return $milestone->fresh();
    }
}
