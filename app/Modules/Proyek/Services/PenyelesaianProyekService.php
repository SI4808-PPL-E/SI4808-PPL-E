<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Services;

use App\Models\User;
use App\Modules\Kendala\Enums\StatusLaporanKendala;
use App\Modules\Kendala\Models\LaporanKendala;
use App\Modules\Pembayaran\Enums\StatusInvoice;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Pembayaran\Services\TagihanEscrowService;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Enums\StatusTask;
use App\Modules\Proyek\Models\Milestone;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PenyelesaianProyekService
{
    public function __construct(
        private readonly TagihanEscrowService $tagihanEscrowService,
        private readonly LogAktivitasService $audit,
    ) {}

    public function penghalangWorkspace(Proyek $proyek, ?Invoice $invoice): ?string
    {
        return $this->penghalangProyek($proyek, $this->laporanAktif($proyek)->exists(), $proyek->milestones)
            ?? $this->penghalangEscrow($invoice);
    }

    public function konfirmasiSelesai(User $klien, Proyek $proyek): Proyek
    {
        return DB::transaction(function () use ($klien, $proyek): Proyek {
            $proyek = Proyek::query()->whereKey($proyek->getKey())->lockForUpdate()->firstOrFail();
            if (! $klien->isKlien() || $klien->klienProfile?->id !== $proyek->klien_profile_id) {
                abort(403, 'Hanya Klien pemilik proyek yang dapat mengonfirmasi penyelesaian.');
            }

            $invoice = Invoice::query()->where('proyek_id', $proyek->id)->lockForUpdate()->first();
            $laporanAktif = $this->laporanAktif($proyek)->lockForUpdate()->first(['id']) !== null;
            $tasks = $proyek->milestones()->with('latestSubmission')->lockForUpdate()->orderBy('id')->get();

            if (($pesan = $this->penghalangProyek($proyek, $laporanAktif, $tasks)) !== null) {
                throw ValidationException::withMessages(['proyek' => $pesan]);
            }

            if (($pesan = $this->penghalangEscrow($invoice)) !== null) {
                throw ValidationException::withMessages(['tagihan' => $pesan]);
            }

            $statusLama = $proyek->status;
            $proyek->update(['status' => StatusProyek::SELESAI, 'tgl_selesai' => now()]);
            $hasil = $this->tagihanEscrowService->lepasDana($proyek->id, $klien->id);

            $this->audit->catat(
                userId: $klien->id,
                aksi: 'KONFIRMASI_PENYELESAIAN_PROYEK',
                entitas: $proyek,
                dataLama: ['status' => $statusLama->value],
                dataBaru: [
                    'status' => StatusProyek::SELESAI->value,
                    'invoice_id' => $invoice?->id,
                    'status_invoice' => $hasil['invoice']->status->value,
                    'mutasi_id' => $hasil['mutasi']?->id,
                ],
            );

            return $proyek->fresh();
        });
    }

    private function penghalangEscrow(?Invoice $invoice): ?string
    {
        return match ($invoice?->status) {
            null => 'Proyek ini belum memiliki tagihan escrow.',
            StatusInvoice::DANA_DITAHAN => null,
            default => "Dana tagihan berstatus {$invoice->status->value} tidak dapat dilepas.",
        };
    }

    /** @return Builder<LaporanKendala> */
    private function laporanAktif(Proyek $proyek): Builder
    {
        return LaporanKendala::query()
            ->where('proyek_id', $proyek->id)
            ->whereIn('status', StatusLaporanKendala::aktif());
    }

    /** @param Collection<int, Milestone> $tasks */
    private function penghalangProyek(Proyek $proyek, bool $laporanAktif, Collection $tasks): ?string
    {
        if (! $proyek->isBerjalan()) {
            return 'Proyek hanya dapat diselesaikan saat berstatus Berjalan.';
        }

        if ($laporanAktif) {
            return 'Selesaikan laporan kendala aktif melalui keputusan Admin sebelum mengonfirmasi proyek.';
        }

        if ($tasks->isEmpty()) {
            return 'Buat minimal satu milestone sebagai dasar peninjauan sebelum menyelesaikan proyek.';
        }

        foreach ($tasks as $task) {
            $bukti = $task->relationLoaded('submissions') ? $task->submissions->sortByDesc('id')->first() : $task->latestSubmission;
            if ($bukti?->umpan_balik_klien !== null) {
                return 'Masih ada permintaan perbaikan yang menunggu bukti pengganti.';
            }

            if ($task->status !== StatusTask::DONE || $bukti === null) {
                return 'Setiap milestone harus berstatus Done dan memiliki bukti kerja.';
            }

            if ($bukti->diterima_klien_pada === null) {
                return 'Terima bukti kerja terbaru setiap milestone sebelum mengonfirmasi penyelesaian.';
            }
        }

        return null;
    }
}
