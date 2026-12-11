<?php

declare(strict_types=1);

namespace App\Modules\Verifikasi\Services;

use App\Modules\Konfigurasi\Services\ConfigurationService;
use App\Modules\Shared\Services\LogAktivitasService;
use App\Modules\Verifikasi\Enums\StatusPengajuan;
use App\Modules\Verifikasi\Models\DokumenVerifikasi;
use App\Modules\Verifikasi\Models\PengajuanVerifikasi;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

class PenandaanDokumenVerifikasiService
{
    private const BATCH_SIZE = 100;

    public function __construct(
        private readonly ConfigurationService $configurationService,
        private readonly LogAktivitasService $logAktivitasService,
    ) {}

    /**
     * @return array{kedaluwarsa_ditandai:int,lewat_retensi_ditandai:int,penandaan_dihapus:int}
     */
    public function sinkronkanPenandaan(): array
    {
        $retensiHari = (int) $this->configurationService->baca('retensi_dokumen_hari');
        $jumlah = [
            'kedaluwarsa_ditandai' => 0,
            'lewat_retensi_ditandai' => 0,
            'penandaan_dihapus' => 0,
        ];

        $this->kandidat($retensiHari)
            ->chunkById(self::BATCH_SIZE, function ($dokumenDalamBatch) use ($retensiHari, &$jumlah): void {
                foreach ($dokumenDalamBatch as $dokumen) {
                    $perubahan = $this->sinkronkanDokumen((int) $dokumen->getKey(), $retensiHari);

                    foreach ($perubahan as $kategori => $status) {
                        if ($status === 'ditandai') {
                            $jumlah[$kategori.'_ditandai']++;
                        } elseif ($status === 'dihapus') {
                            $jumlah['penandaan_dihapus']++;
                        }
                    }
                }
            });

        return $jumlah;
    }

    private function kandidat(int $retensiHari): Builder
    {
        $cutoff = now()->subDays($retensiHari);

        return DokumenVerifikasi::query()
            ->where(function (Builder $query) use ($cutoff): void {
                $query->whereNotNull('kedaluwarsa_ditandai_pada')
                    ->orWhereNotNull('lewat_retensi_ditandai_pada')
                    ->orWhere(function (Builder $expired): void {
                        $expired
                            ->whereNotNull('kedaluwarsa')
                            ->whereDate('kedaluwarsa', '<', today())
                            ->whereDoesntHave(
                                'pengajuan',
                                fn (Builder $pengajuan): Builder => $pengajuan->whereIn('status', [
                                    StatusPengajuan::REJECTED->value,
                                    StatusPengajuan::DIBATALKAN->value,
                                ])
                            );
                    })
                    ->orWhereHas(
                        'pengajuan',
                        fn (Builder $pengajuan): Builder => $pengajuan
                            ->where('status', StatusPengajuan::APPROVED->value)
                            ->whereNotNull('waktu_tinjau')
                            ->where('waktu_tinjau', '<', $cutoff)
                    );
            })
            ->orderBy('id');
    }

    /**
     * @return array{kedaluwarsa:string|null,lewat_retensi:string|null}
     */
    private function sinkronkanDokumen(int $id, int $retensiHari): array
    {
        return DB::transaction(function () use ($id, $retensiHari): array {
            $dokumen = DokumenVerifikasi::query()
                ->whereKey($id)
                ->lockForUpdate()
                ->first();

            if ($dokumen === null) {
                return ['kedaluwarsa' => null, 'lewat_retensi' => null];
            }

            $pengajuan = PengajuanVerifikasi::query()
                ->whereKey($dokumen->pengajuan_verifikasi_id)
                ->lockForUpdate()
                ->firstOrFail();
            $dokumen->setRelation('pengajuan', $pengajuan);

            $sekarang = now();
            $tidakValid = in_array($pengajuan->status, [
                StatusPengajuan::REJECTED,
                StatusPengajuan::DIBATALKAN,
            ], true);
            $kedaluwarsa = ! $tidakValid
                && $dokumen->kedaluwarsa !== null
                && $dokumen->kedaluwarsa->lt(today());
            $lewatRetensi = ! $tidakValid
                && ! $kedaluwarsa
                && $pengajuan->status === StatusPengajuan::APPROVED
                && $pengajuan->waktu_tinjau !== null
                && $pengajuan->waktu_tinjau->copy()->addDays($retensiHari)->isPast();

            $perubahan = [
                'kedaluwarsa' => $this->sinkronkanPenanda(
                    $dokumen,
                    'kedaluwarsa_ditandai_pada',
                    $kedaluwarsa,
                    $sekarang,
                    $retensiHari
                ),
                'lewat_retensi' => $this->sinkronkanPenanda(
                    $dokumen,
                    'lewat_retensi_ditandai_pada',
                    $lewatRetensi,
                    $sekarang,
                    $retensiHari
                ),
            ];

            if (in_array('ditandai', $perubahan, true) || in_array('dihapus', $perubahan, true)) {
                $dokumen->save();
            }

            return $perubahan;
        });
    }

    private function sinkronkanPenanda(
        DokumenVerifikasi $dokumen,
        string $kolom,
        bool $perluDitandai,
        Carbon $sekarang,
        int $retensiHari
    ): ?string {
        $waktuLama = $dokumen->getAttribute($kolom);
        $kategori = $kolom === 'kedaluwarsa_ditandai_pada' ? 'kedaluwarsa' : 'lewat_retensi';

        if ($perluDitandai && $waktuLama === null) {
            $dokumen->setAttribute($kolom, $sekarang);
            $this->catatPerubahanPenandaan($dokumen, $kolom, null, $sekarang, $kategori, $retensiHari);

            return 'ditandai';
        }

        if (! $perluDitandai && $waktuLama !== null) {
            $dokumen->setAttribute($kolom, null);
            $this->catatPerubahanPenandaan($dokumen, $kolom, $waktuLama, null, $kategori, $retensiHari);

            return 'dihapus';
        }

        return null;
    }

    private function catatPerubahanPenandaan(
        DokumenVerifikasi $dokumen,
        string $kolom,
        ?Carbon $waktuLama,
        ?Carbon $waktuBaru,
        string $kategori,
        int $retensiHari
    ): void {
        $ditandai = $waktuBaru !== null;
        $aksi = match ([$kategori, $ditandai]) {
            ['kedaluwarsa', true] => 'TANDAI_DOKUMEN_KEDALUWARSA',
            ['kedaluwarsa', false] => 'HAPUS_TANDA_DOKUMEN_KEDALUWARSA',
            ['lewat_retensi', true] => 'TANDAI_DOKUMEN_LEWAT_RETENSI',
            default => 'HAPUS_TANDA_DOKUMEN_LEWAT_RETENSI',
        };
        $konteks = $kategori === 'kedaluwarsa'
            ? ['kedaluwarsa' => $dokumen->kedaluwarsa?->toDateString()]
            : [
                'waktu_tinjau' => $dokumen->pengajuan?->waktu_tinjau?->toIso8601String(),
                'retensi_dokumen_hari' => $retensiHari,
            ];

        $this->logAktivitasService->catat(
            userId: null,
            aksi: $aksi,
            entitas: $dokumen,
            dataLama: [$kolom => $waktuLama?->toIso8601String()] + $konteks,
            dataBaru: [$kolom => $waktuBaru?->toIso8601String()] + $konteks
        );
    }
}
