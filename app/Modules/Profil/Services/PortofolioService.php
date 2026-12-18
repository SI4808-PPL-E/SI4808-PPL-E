<?php

declare(strict_types=1);

namespace App\Modules\Profil\Services;

use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\Portofolio;
use App\Modules\Shared\Services\LogAktivitasService;
use App\Modules\Shared\Services\PrivateFileCleanupService;
use Closure;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class PortofolioService
{
    public function __construct(
        protected LogAktivitasService $logAktivitasService,
        private readonly PrivateFileCleanupService $fileCleanup,
    ) {}

    public function create(
        FreelancerProfile $profile,
        array $data,
        ?UploadedFile $file
    ): Portofolio {
        return $this->withUpload($file, function (?string $newPath) use ($profile, $data): Portofolio {
            $portofolio = $profile->portofolio()->make($this->attributes($data, $newPath));
            $this->save($portofolio);

            $this->logAktivitasService->catat(
                userId: $profile->user_id,
                aksi: 'TAMBAH_PORTOFOLIO',
                entitas: $portofolio,
                dataLama: null,
                dataBaru: $portofolio->toArray(),
            );

            return $portofolio;
        });
    }

    public function update(
        Portofolio $portofolio,
        array $data,
        ?UploadedFile $file,
        bool $removeFile = false
    ): Portofolio {
        return $this->withUpload($file, function (?string $newPath) use ($portofolio, $data, $removeFile): Portofolio {
            $locked = Portofolio::query()->lockForUpdate()->findOrFail($portofolio->getKey());
            $before = $locked->toArray();
            $oldPath = $locked->file_path;
            $nextPath = $newPath ?? ($removeFile ? null : $oldPath);
            $this->save($locked->fill($this->attributes($data, $nextPath)));

            $this->logAktivitasService->catat(
                userId: $locked->freelancerProfile?->user_id,
                aksi: 'UPDATE_PORTOFOLIO',
                entitas: $locked,
                dataLama: $before,
                dataBaru: $locked->toArray(),
            );

            if ($oldPath && $oldPath !== $nextPath) {
                $this->fileCleanup->enqueueAfterCommitCleanup($oldPath);
            }

            return $locked;
        });
    }

    public function delete(Portofolio $portofolio): void
    {
        DB::transaction(function () use ($portofolio): void {
            $locked = Portofolio::query()->lockForUpdate()->findOrFail($portofolio->getKey());
            $before = $locked->toArray();
            $userId = $locked->freelancerProfile?->user_id;
            if (! $locked->delete()) {
                throw new RuntimeException('Portofolio gagal dihapus.');
            }

            $this->logAktivitasService->catat(
                userId: $userId,
                aksi: 'HAPUS_PORTOFOLIO',
                entitas: $locked,
                dataLama: $before,
                dataBaru: null,
            );

            if ($locked->file_path) {
                $this->fileCleanup->enqueueAfterCommitCleanup($locked->file_path);
            }
        });
    }

    /** @param Closure(?string): Portofolio $write */
    private function withUpload(?UploadedFile $file, Closure $write): Portofolio
    {
        $path = $file?->store('portofolio', 'local');
        if ($path === false) {
            throw new RuntimeException('Berkas portofolio gagal disimpan ke disk privat.');
        }

        try {
            return DB::transaction(fn () => $write($path));
        } catch (Throwable $exception) {
            if ($path !== null) {
                $this->fileCleanup->discardUncommittedUpload($path);
            }

            throw $exception;
        }
    }

    private function save(Portofolio $portofolio): void
    {
        if (! $portofolio->save()) {
            throw new RuntimeException('Portofolio gagal disimpan.');
        }
    }

    private function attributes(array $data, ?string $path): array
    {
        return [
            'judul' => $data['judul'],
            'deskripsi' => $data['deskripsi'] ?? null,
            'file_path' => $path,
            'tautan' => $data['tautan'] ?? null,
        ];
    }

    public function getFileResponse(Portofolio $portofolio): StreamedResponse
    {
        $path = $portofolio->file_path;

        if (! $path || ! Storage::disk('local')->exists($path)) {
            abort(404, 'Berkas portofolio tidak ditemukan.');
        }

        return Storage::disk('local')->response($path);
    }

    /**
     * Memformat item portofolio untuk payload UI termasuk metadata pratinjau gambar.
     *
     * @return array{id:int,judul:string,deskripsi:?string,file_path:?string,tautan:?string,is_image:bool,file_extension:?string,file_url:?string}
     */
    public function serializeItem(Portofolio $item): array
    {
        $ext = $item->file_path ? strtolower((string) pathinfo($item->file_path, PATHINFO_EXTENSION)) : null;

        return [
            'id' => $item->id,
            'judul' => $item->judul,
            'deskripsi' => $item->deskripsi,
            'file_path' => $item->file_path,
            'tautan' => $item->tautan,
            'is_image' => $ext !== null && in_array($ext, ['jpg', 'jpeg', 'png', 'webp'], true),
            'file_extension' => $ext ?: null,
            'file_url' => $item->file_path ? route('portofolio.file', $item->id) : null,
        ];
    }
}
