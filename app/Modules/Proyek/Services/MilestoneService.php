<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Services;

use App\Modules\Proyek\Enums\StatusTask;
use App\Modules\Proyek\Models\Milestone;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Models\RencanaKerja;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class MilestoneService
{
    public function __construct(
        protected LogAktivitasService $logAktivitasService
    ) {}

    /**
     * Cegah task manual dibuat saat usulan milestone masih ditinjau atau direvisi,
     * karena persetujuan usulan mensyaratkan proyek belum memiliki milestone.
     *
     * @throws ValidationException
     */
    private function pastikanTidakAdaUsulanMenunggu(Proyek $proyek): void
    {
        $status = RencanaKerja::query()->where('proyek_id', $proyek->id)->value('status');

        if (in_array($status, [RencanaKerjaService::STATUS_DIAJUKAN, RencanaKerjaService::STATUS_REVISI], true)) {
            throw ValidationException::withMessages([
                'milestone' => 'Selesaikan usulan milestone yang sedang ditinjau sebelum menambah task manual.',
            ]);
        }
    }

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
            $lockedProyek = $this->kunciProyekBerjalan(
                $proyek->id,
                'Task hanya dapat ditambahkan pada proyek yang berstatus Berjalan.'
            );
            $this->pastikanTidakAdaUsulanMenunggu($lockedProyek);
            $newNominal = $this->validasiBatasBobot($lockedProyek, (string) $data['bobot_nominal']);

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
            $lockedProyek = $this->kunciProyekBerjalan(
                $milestone->proyek_id,
                'Task hanya dapat diubah pada proyek yang berstatus Berjalan.'
            );
            $milestone = $lockedProyek->milestones()->findOrFail($milestone->getKey());

            if ($milestone->submissions()->exists() && (
                $milestone->judul !== $data['judul']
                || bccomp((string) $milestone->bobot_nominal, (string) $data['bobot_nominal'], 2) !== 0
                || $milestone->kriteria_penerimaan !== null
            )) {
                throw ValidationException::withMessages([
                    'milestone' => 'Milestone yang sudah memiliki bukti tidak dapat diubah agar histori tinjauan tetap utuh.',
                ]);
            }

            $newNominal = $this->validasiBatasBobot($lockedProyek, (string) $data['bobot_nominal'], $milestone->id);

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
            $milestone = $this->ambilTaskAktif($milestone, 'Task hanya dapat dihapus pada proyek yang berstatus Berjalan.');

            if ($milestone->submissions()->exists()) {
                throw ValidationException::withMessages(['milestone' => 'Task yang sudah memiliki bukti kerja tidak dapat dihapus.']);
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
        return DB::transaction(function () use ($milestone): Milestone {
            $milestone = $this->ambilTaskAktif($milestone, 'Pembaruan progres hanya dapat dilakukan pada proyek yang berstatus Berjalan.');

            if (! $milestone->canBeMarkedDone()) {
                throw ValidationException::withMessages([
                    'status' => 'Hanya task To-Do, In Progress, In Review, atau Perlu Perbaikan yang dapat ditandai Done.',
                ]);
            }

            $this->pastikanTidakMenungguPerbaikan($milestone);
            $milestone->update(['status' => StatusTask::DONE]);

            return $milestone->fresh();
        });
    }

    /**
     * Memperbarui status progres task di papan Kanban oleh Freelancer.
     *
     * @throws ValidationException
     */
    public function ubahStatus(Milestone $milestone, StatusTask $targetStatus): Milestone
    {
        return DB::transaction(function () use ($milestone, $targetStatus): Milestone {
            $milestone = $this->ambilTaskAktif($milestone, 'Pembaruan progres hanya dapat dilakukan pada proyek yang berstatus Berjalan.');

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

            if ($targetStatus === StatusTask::DONE) {
                $this->pastikanTidakMenungguPerbaikan($milestone);
            }

            $milestone->update(['status' => $targetStatus]);

            return $milestone->fresh();
        });
    }

    private function pastikanTidakMenungguPerbaikan(Milestone $milestone): void
    {
        if ($milestone->punyaRevisiTerbuka()) {
            throw ValidationException::withMessages([
                'status' => 'Kirim bukti pengganti sebelum menandai milestone ini Done.',
            ]);
        }
    }

    private function ambilTaskAktif(Milestone $milestone, string $pesan): Milestone
    {
        $proyek = $this->kunciProyekBerjalan($milestone->proyek_id, $pesan);

        return $proyek->milestones()->findOrFail($milestone->getKey());
    }

    private function kunciProyekBerjalan(int $proyekId, string $pesan): Proyek
    {
        /** @var Proyek $proyek */
        $proyek = Proyek::query()->lockForUpdate()->findOrFail($proyekId);

        if (! $proyek->isBerjalan()) {
            throw ValidationException::withMessages(['proyek' => $pesan]);
        }

        return $proyek;
    }

    private function validasiBatasBobot(Proyek $proyek, string $nominalInput, ?int $kecualiMilestoneId = null): string
    {
        $query = $proyek->milestones()->select('bobot_nominal');

        if ($kecualiMilestoneId !== null) {
            $query->where('id', '!=', $kecualiMilestoneId);
        }

        $totalSaatIni = $query->cursor()->reduce(
            fn (string $total, Milestone $item): string => bcadd($total, (string) $item->bobot_nominal, 2),
            '0.00'
        );

        $newNominal = bcadd($nominalInput, '0', 2);
        $calculatedTotal = bcadd($totalSaatIni, $newNominal, 2);
        $maxHarga = bcadd((string) $proyek->harga_disepakati, '0', 2);

        if (bccomp($calculatedTotal, $maxHarga, 2) === 1) {
            throw ValidationException::withMessages([
                'bobot_nominal' => 'Total alokasi bobot milestone (Rp '.$this->formatNominal($calculatedTotal).') melebihi nilai kontrak kerja (Rp '.$this->formatNominal($maxHarga).').',
            ]);
        }

        return $newNominal;
    }

    private function formatNominal(string $nominal): string
    {
        $bulat = explode('.', $nominal)[0];

        return preg_replace('/\B(?=(\d{3})+(?!\d))/', '.', $bulat) ?? $bulat;
    }
}
