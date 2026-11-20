<?php

declare(strict_types=1);

namespace App\Modules\Verifikasi\Services;

use App\Models\User;
use App\Modules\Konfigurasi\Services\ConfigurationService;
use App\Modules\Shared\Services\LogAktivitasService;
use App\Modules\Verifikasi\Enums\StatusPengajuan;
use App\Modules\Verifikasi\Models\DokumenVerifikasi;
use App\Modules\Verifikasi\Models\PengajuanVerifikasi;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class DokumenVerifikasiService
{
    public function __construct(
        private readonly ConfigurationService $configurationService,
        private readonly LogAktivitasService $logAktivitasService,
    ) {}

    /**
     * @return list<array<string, mixed>>
     */
    public function daftar(?string $kategori = null): array
    {
        $retensiHari = (int) $this->configurationService->baca('retensi_dokumen_hari');

        $dokumen = DokumenVerifikasi::query()
            ->with(['pengajuan.freelancerProfile.user:id,name,email', 'jenisDokumen'])
            ->orderByRaw('kedaluwarsa IS NULL')
            ->orderBy('kedaluwarsa')
            ->orderBy('id')
            ->get()
            ->map(fn (DokumenVerifikasi $item): array => $this->ringkas($item, $retensiHari))
            ->filter(fn (array $item): bool => $kategori === null || $item['kategori'] === $kategori)
            ->values();

        return $dokumen->all();
    }

    /**
     * @return array{aktif:int,kedaluwarsa:int,tidak_valid:int,lewat_retensi:int,total:int}
     */
    public function ringkasan(): array
    {
        $ringkasan = ['aktif' => 0, 'kedaluwarsa' => 0, 'tidak_valid' => 0, 'lewat_retensi' => 0];

        foreach ($this->daftar() as $dokumen) {
            $ringkasan[$dokumen['kategori']]++;
        }

        $ringkasan['total'] = array_sum($ringkasan);

        return $ringkasan;
    }

    /**
     * @throws ValidationException
     */
    public function hapus(User $admin, DokumenVerifikasi $dokumen): void
    {
        DB::transaction(function () use ($admin, $dokumen): void {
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

            $disk = Storage::disk('local');

            if ($disk->exists($dokumen->file_path) && ! $disk->delete($dokumen->file_path)) {
                throw ValidationException::withMessages([
                    'dokumen' => 'Berkas fisik gagal dihapus. Data dokumen tidak diubah.',
                ]);
            }

            $dokumen->delete();

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'HAPUS_DOKUMEN_VERIFIKASI',
                entitas: $dokumen,
                dataLama: $dataLama,
                dataBaru: null
            );
        });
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
