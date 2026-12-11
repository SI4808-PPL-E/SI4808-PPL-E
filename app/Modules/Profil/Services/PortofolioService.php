<?php

declare(strict_types=1);

namespace App\Modules\Profil\Services;

use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\Portofolio;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PortofolioService
{
    public function __construct(
        protected LogAktivitasService $logAktivitasService
    ) {}

    public function create(
        FreelancerProfile $profile,
        array $data,
        ?UploadedFile $file
    ): Portofolio {
        $filePath = null;

        if ($file !== null) {
            $filePath = $file->store('portofolio', 'local');
        }

        $portofolio = $profile->portofolio()->create([
            'judul' => $data['judul'],
            'deskripsi' => $data['deskripsi'] ?? null,
            'file_path' => $filePath,
            'tautan' => $data['tautan'] ?? null,
        ]);

        $this->logAktivitasService->catat(
            userId: $profile->user_id,
            aksi: 'TAMBAH_PORTOFOLIO',
            entitas: $portofolio,
            dataLama: null,
            dataBaru: $portofolio->toArray()
        );

        return $portofolio;
    }

    public function update(
        Portofolio $portofolio,
        array $data,
        ?UploadedFile $file,
        bool $removeFile = false
    ): Portofolio {
        $dataLama = $portofolio->toArray();
        $filePath = $portofolio->file_path;

        if ($file !== null) {
            $newPath = $file->store('portofolio', 'local');
            if ($newPath !== false) {
                if ($filePath && Storage::disk('local')->exists($filePath)) {
                    Storage::disk('local')->delete($filePath);
                }
                $filePath = $newPath;
            }
        } elseif ($removeFile && $filePath) {
            if (Storage::disk('local')->exists($filePath)) {
                Storage::disk('local')->delete($filePath);
            }
            $filePath = null;
        }

        $portofolio->update([
            'judul' => $data['judul'],
            'deskripsi' => $data['deskripsi'] ?? null,
            'file_path' => $filePath,
            'tautan' => $data['tautan'] ?? null,
        ]);

        $this->logAktivitasService->catat(
            userId: $portofolio->freelancerProfile?->user_id,
            aksi: 'UPDATE_PORTOFOLIO',
            entitas: $portofolio,
            dataLama: $dataLama,
            dataBaru: $portofolio->toArray()
        );

        return $portofolio;
    }

    public function delete(Portofolio $portofolio): void
    {
        $dataLama = $portofolio->toArray();
        $userId = $portofolio->freelancerProfile?->user_id;

        if ($portofolio->file_path && Storage::disk('local')->exists($portofolio->file_path)) {
            Storage::disk('local')->delete($portofolio->file_path);
        }

        $portofolio->delete();

        if ($userId) {
            $this->logAktivitasService->catat(
                userId: $userId,
                aksi: 'HAPUS_PORTOFOLIO',
                entitas: $portofolio,
                dataLama: $dataLama,
                dataBaru: null
            );
        }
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
