<?php

declare(strict_types=1);

namespace App\Modules\Pengumuman\Services;

use App\Models\User;
use App\Modules\Pengumuman\Enums\StatusPengumuman;
use App\Modules\Shared\Models\Pengumuman;
use App\Modules\Shared\Services\LogAktivitasService;
use App\Modules\Shared\Services\PrivateFileCleanupService;
use Illuminate\Http\UploadedFile;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class PengumumanService
{
    private const DISK = 'local'; // disk privat: storage/app/private

    private const FOLDER = 'pengumuman';

    public function __construct(
        private readonly LogAktivitasService $logAktivitasService,
        private readonly PrivateFileCleanupService $fileCleanup,
    ) {}

    /** @return LengthAwarePaginator<int, Pengumuman> */
    public function daftar(int $perPage = 10): LengthAwarePaginator
    {
        return Pengumuman::query()
            ->latest()
            ->paginate($perPage);
    }

    public function buat(User $admin, array $data, ?UploadedFile $banner): Pengumuman
    {
        return $this->simpanDenganBanner($banner, function (?string $path) use ($admin, $data): Pengumuman {
            $pengumuman = Pengumuman::create([
                'admin_id' => $admin->id,
                'judul' => $data['judul'],
                'isi' => $data['isi'],
                'banner_path' => $path,
                'target' => $data['target'],
                'tanggal_mulai' => $data['tanggal_mulai'],
                'tanggal_selesai' => $data['tanggal_selesai'],
                'status' => StatusPengumuman::AKTIF->value,
            ]);

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'TAMBAH_PENGUMUMAN',
                entitas: $pengumuman,
                dataBaru: $pengumuman->toArray()
            );

            return $pengumuman;
        });
    }

    public function ubah(
        User $admin,
        Pengumuman $pengumuman,
        array $data,
        ?UploadedFile $banner,
        bool $hapusBanner = false
    ): Pengumuman {
        return $this->simpanDenganBanner($banner, function (?string $pathBaru) use ($admin, $pengumuman, $data, $hapusBanner): Pengumuman {
            $pengumuman = Pengumuman::query()->lockForUpdate()->findOrFail($pengumuman->getKey());
            $dataLama = $pengumuman->toArray();
            $pathLama = $pengumuman->banner_path;
            $bannerPath = $pathBaru ?? ($hapusBanner ? null : $pathLama);

            $pengumuman->update([
                'judul' => $data['judul'],
                'isi' => $data['isi'],
                'banner_path' => $bannerPath,
                'target' => $data['target'],
                'tanggal_mulai' => $data['tanggal_mulai'],
                'tanggal_selesai' => $data['tanggal_selesai'],
            ]);

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'UBAH_PENGUMUMAN',
                entitas: $pengumuman,
                dataLama: $dataLama,
                dataBaru: $pengumuman->toArray()
            );

            if ($pathLama !== null && $pathLama !== $bannerPath) {
                $this->fileCleanup->enqueueAfterCommitCleanup($pathLama);
            }

            return $pengumuman;
        });
    }

    /**
     * Menonaktifkan pengumuman aktif, atau mengaktifkan kembali yang nonaktif.
     */
    public function ubahStatus(User $admin, Pengumuman $pengumuman): Pengumuman
    {
        return DB::transaction(function () use ($admin, $pengumuman): Pengumuman {
            $pengumuman = Pengumuman::query()->lockForUpdate()->findOrFail($pengumuman->getKey());
            $dataLama = $pengumuman->toArray();

            $statusBaru = $pengumuman->status === StatusPengumuman::AKTIF->value
                ? StatusPengumuman::NONAKTIF
                : StatusPengumuman::AKTIF;

            $pengumuman->update(['status' => $statusBaru->value]);

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: $statusBaru === StatusPengumuman::NONAKTIF ? 'NONAKTIFKAN_PENGUMUMAN' : 'AKTIFKAN_PENGUMUMAN',
                entitas: $pengumuman,
                dataLama: $dataLama,
                dataBaru: $pengumuman->toArray()
            );

            return $pengumuman;
        });
    }

    public function hapus(User $admin, Pengumuman $pengumuman): void
    {
        DB::transaction(function () use ($admin, $pengumuman): void {
            $pengumuman = Pengumuman::query()->lockForUpdate()->findOrFail($pengumuman->getKey());
            $dataLama = $pengumuman->toArray();
            $pengumuman->delete();

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'HAPUS_PENGUMUMAN',
                entitas: $pengumuman,
                dataLama: $dataLama
            );

            if ($pengumuman->banner_path !== null) {
                $this->fileCleanup->enqueueAfterCommitCleanup($pengumuman->banner_path);
            }
        });
    }

    public function bannerResponse(Pengumuman $pengumuman): StreamedResponse
    {
        $path = $pengumuman->banner_path;

        if (! $path || ! Storage::disk(self::DISK)->exists($path)) {
            abort(404, 'Banner pengumuman tidak ditemukan.');
        }

        return Storage::disk(self::DISK)->response($path);
    }

    /** @param  callable(?string): Pengumuman  $simpan */
    private function simpanDenganBanner(?UploadedFile $banner, callable $simpan): Pengumuman
    {
        $path = $banner?->store(self::FOLDER, self::DISK);
        if ($path === false) {
            throw ValidationException::withMessages(['banner' => 'Banner gagal disimpan. Silakan coba lagi.']);
        }

        try {
            return DB::transaction(fn (): Pengumuman => $simpan($path));
        } catch (Throwable $exception) {
            if ($path !== null) {
                $this->fileCleanup->discardUncommittedUpload($path);
            }

            throw $exception;
        }
    }
}
