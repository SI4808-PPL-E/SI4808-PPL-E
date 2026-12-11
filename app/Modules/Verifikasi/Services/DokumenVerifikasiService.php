<?php

declare(strict_types=1);

namespace App\Modules\Verifikasi\Services;

use App\Models\User;
use App\Modules\Konfigurasi\Services\ConfigurationService;
use App\Modules\Shared\Services\LogAktivitasService;
use App\Modules\Shared\Services\PrivateFileCleanupService;
use App\Modules\Verifikasi\Enums\StatusPengajuan;
use App\Modules\Verifikasi\Models\DokumenVerifikasi;
use App\Modules\Verifikasi\Models\PengajuanVerifikasi;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class DokumenVerifikasiService
{
    private const PER_PAGE = 25;

    public function __construct(
        private readonly ConfigurationService $configurationService,
        private readonly LogAktivitasService $logAktivitasService,
        private readonly PrivateFileCleanupService $privateFileCleanupService,
    ) {}

    /**
     * @return LengthAwarePaginator<int, array<string, mixed>>
     */
    public function daftar(?string $kategori = null): LengthAwarePaginator
    {
        $retensiHari = (int) $this->configurationService->baca('retensi_dokumen_hari');

        return $this->filterKategori($this->queryDokumen(), $kategori, $retensiHari)
            ->paginate(self::PER_PAGE)
            ->withQueryString()
            ->through(fn (DokumenVerifikasi $item): array => $this->ringkas($item, $retensiHari));
    }

    /**
     * @return array{aktif:int,kedaluwarsa:int,tidak_valid:int,lewat_retensi:int,total:int}
     */
    public function ringkasan(): array
    {
        $retensiHari = (int) $this->configurationService->baca('retensi_dokumen_hari');
        $query = $this->queryDokumen();
        $ringkasan = [
            'aktif' => $this->filterKategori(clone $query, 'aktif', $retensiHari)->count(),
            'kedaluwarsa' => $this->filterKategori(clone $query, 'kedaluwarsa', $retensiHari)->count(),
            'tidak_valid' => $this->filterKategori(clone $query, 'tidak_valid', $retensiHari)->count(),
            'lewat_retensi' => $this->filterKategori(clone $query, 'lewat_retensi', $retensiHari)->count(),
            'total' => (clone $query)->count(),
        ];

        return $ringkasan;
    }

    /**
     * @throws ValidationException
     */
    public function hapus(User $admin, DokumenVerifikasi $dokumen): void
    {
        $penghapusanId = DB::transaction(function () use ($admin, $dokumen): int {
            $dokumen = DokumenVerifikasi::query()
                ->with('jenisDokumen')
                ->whereKey($dokumen->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            $dataLama = [
                'jenis_dokumen' => $dokumen->jenisDokumen?->nama,
                'file_path' => $dokumen->file_path,
                'kedaluwarsa' => $dokumen->kedaluwarsa?->toDateString(),
            ];

            $cleanup = $this->privateFileCleanupService->enqueue($dokumen->file_path);

            $dokumen->delete();

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'HAPUS_DOKUMEN_VERIFIKASI',
                entitas: $dokumen,
                dataLama: $dataLama,
                dataBaru: null
            );

            return (int) $cleanup->getKey();
        });

        try {
            $this->privateFileCleanupService->process($penghapusanId);
        } catch (\RuntimeException) {
            throw ValidationException::withMessages([
                'dokumen' => 'Data dokumen dihapus, tetapi berkas fisik masih dalam antrean cleanup dan akan dicoba ulang.',
            ]);
        }
    }

    private function queryDokumen(): Builder
    {
        return DokumenVerifikasi::query()
            ->with(['pengajuan.freelancerProfile.user:id,name,email', 'jenisDokumen'])
            ->orderByRaw('kedaluwarsa IS NULL')
            ->orderBy('kedaluwarsa')
            ->orderBy('id');
    }

    private function filterKategori(Builder $query, ?string $kategori, int $retensiHari): Builder
    {
        if ($kategori === null) {
            return $query;
        }

        if ($kategori === 'tidak_valid') {
            return $query->whereHas(
                'pengajuan',
                fn (Builder $pengajuan): Builder => $pengajuan->whereIn('status', [
                    StatusPengajuan::REJECTED->value,
                    StatusPengajuan::DIBATALKAN->value,
                ])
            );
        }

        $query = $this->withoutInvalid($query);

        if ($kategori === 'kedaluwarsa') {
            return $query
                ->whereNotNull('kedaluwarsa')
                ->whereDate('kedaluwarsa', '<', today());
        }

        $query = $this->withoutExpired($query);

        if ($kategori === 'lewat_retensi') {
            $cutoff = CarbonImmutable::now()->subDays($retensiHari);

            return $query->whereHas(
                'pengajuan',
                fn (Builder $pengajuan): Builder => $pengajuan
                    ->where('status', StatusPengajuan::APPROVED->value)
                    ->whereNotNull('waktu_tinjau')
                    ->where('waktu_tinjau', '<', $cutoff)
            );
        }

        if ($kategori === 'aktif') {
            return $this->withoutPastRetention($query, $retensiHari);
        }

        return $query;
    }

    private function withoutInvalid(Builder $query): Builder
    {
        return $query->whereDoesntHave(
            'pengajuan',
            fn (Builder $pengajuan): Builder => $pengajuan->whereIn('status', [
                StatusPengajuan::REJECTED->value,
                StatusPengajuan::DIBATALKAN->value,
            ])
        );
    }

    private function withoutExpired(Builder $query): Builder
    {
        return $query->where(function (Builder $expiry): void {
            $expiry->whereNull('kedaluwarsa')
                ->orWhereDate('kedaluwarsa', '>=', today());
        });
    }

    private function withoutPastRetention(Builder $query, int $retensiHari): Builder
    {
        $cutoff = CarbonImmutable::now()->subDays($retensiHari);

        return $query->whereDoesntHave(
            'pengajuan',
            fn (Builder $pengajuan): Builder => $pengajuan
                ->where('status', StatusPengajuan::APPROVED->value)
                ->whereNotNull('waktu_tinjau')
                ->where('waktu_tinjau', '<', $cutoff)
        );
    }

    /**
     * @return array<string, mixed>
     */
    private function ringkas(DokumenVerifikasi $dokumen, int $retensiHari): array
    {
        $pengajuan = $dokumen->pengajuan;
        $statusPengajuan = $pengajuan?->status;
        $disk = Storage::disk('local');
        $adaBerkas = $disk->exists($dokumen->file_path);

        [$kategori, $label, $alasan] = $this->kategoriDokumen($dokumen, $pengajuan, $statusPengajuan, $retensiHari);

        return [
            'id' => $dokumen->id,
            'jenis' => $dokumen->jenisDokumen?->nama ?? 'Jenis dokumen dihapus',
            'nama_berkas' => basename($dokumen->file_path),
            'ada_berkas' => $adaBerkas,
            'ukuran_byte' => $adaBerkas ? $disk->size($dokumen->file_path) : null,
            'kedaluwarsa' => $dokumen->kedaluwarsa?->toDateString(),
            'pemilik' => $pengajuan?->freelancerProfile?->user?->name,
            'email' => $pengajuan?->freelancerProfile?->user?->email,
            'nomor_pengajuan' => $pengajuan ? sprintf('#VER-%05d', $pengajuan->id) : null,
            'status_pengajuan' => $statusPengajuan?->value,
            'waktu_tinjau' => $pengajuan?->waktu_tinjau?->toIso8601String(),
            'kategori' => $kategori,
            'label_status' => $label,
            'alasan_status' => $alasan,
        ];
    }

    /**
     * @return array{0:string,1:string,2:string}
     */
    private function kategoriDokumen(
        DokumenVerifikasi $dokumen,
        ?PengajuanVerifikasi $pengajuan,
        ?StatusPengajuan $statusPengajuan,
        int $retensiHari
    ): array {
        if ($statusPengajuan === StatusPengajuan::REJECTED || $statusPengajuan === StatusPengajuan::DIBATALKAN) {
            return [
                'tidak_valid',
                'Tidak valid',
                'Dokumen berasal dari pengajuan yang ditolak atau dibatalkan.',
            ];
        }

        if ($dokumen->kedaluwarsa !== null && $dokumen->kedaluwarsa->lt(today())) {
            return [
                'kedaluwarsa',
                'Kedaluwarsa',
                'Masa berlaku dokumen sudah lewat.',
            ];
        }

        if ($statusPengajuan === StatusPengajuan::APPROVED
            && $pengajuan->waktu_tinjau !== null
            && $pengajuan->waktu_tinjau->copy()->addDays($retensiHari)->isPast()) {
            return [
                'lewat_retensi',
                'Lewat retensi',
                "Melewati masa retensi {$retensiHari} hari sejak keputusan terakhir.",
            ];
        }

        return ['aktif', 'Aktif', 'Dokumen masih dalam masa berlaku.'];
    }
}
