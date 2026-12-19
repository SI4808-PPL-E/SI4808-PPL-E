<?php

declare(strict_types=1);

namespace App\Modules\Profil\Services;

use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Shared\Services\LogAktivitasService;
use App\Modules\Shared\Services\PrivateFileCleanupService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class FreelancerProfileService
{
    public function __construct(
        protected LogAktivitasService $logAktivitasService,
        private readonly PrivateFileCleanupService $fileCleanup,
    ) {}

    /**
     * Memperbarui bio dan/atau foto profil freelancer.
     */
    public function updateBioAndPhoto(
        FreelancerProfile $profile,
        ?string $bio,
        ?UploadedFile $photo
    ): FreelancerProfile {
        $newPath = $photo?->store('profile-photos', 'local');
        if ($newPath === false) {
            throw new RuntimeException('Foto profil baru gagal disimpan ke disk privat.');
        }

        try {
            return $this->persistProfile(
                $profile,
                'UPDATE_PROFIL_FREELANCER',
                ['bio' => $bio] + ($newPath === null ? [] : ['foto_path' => $newPath]),
                ['bio', 'foto_path'],
            );
        } catch (Throwable $exception) {
            if ($newPath !== null) {
                $this->fileCleanup->discardUncommittedUpload($newPath);
            }

            throw $exception;
        }
    }

    /**
     * Menghapus foto profil freelancer dan kembali ke avatar default.
     */
    public function deletePhoto(FreelancerProfile $profile): FreelancerProfile
    {
        return $this->persistProfile($profile, 'HAPUS_FOTO_PROFIL', ['foto_path' => null], ['foto_path']);
    }

    private function persistProfile(FreelancerProfile $profile, string $action, array $changes, array $auditFields): FreelancerProfile
    {
        return DB::transaction(function () use ($profile, $action, $changes, $auditFields): FreelancerProfile {
            $locked = FreelancerProfile::query()->whereKey($profile->getKey())->lockForUpdate()->firstOrFail();
            $oldPath = $locked->foto_path;
            $before = $locked->only($auditFields);

            if (! $locked->fill($changes)->save()) {
                throw new RuntimeException('Perubahan profil gagal disimpan.');
            }

            $this->logAktivitasService->catat(
                userId: $locked->user_id,
                aksi: $action,
                entitas: $locked,
                dataLama: $before,
                dataBaru: $locked->only($auditFields),
            );

            if ($oldPath && $oldPath !== $locked->foto_path) {
                $this->fileCleanup->enqueueAfterCommitCleanup($oldPath);
            }

            return $locked;
        });
    }

    /**
     * Mengambil file foto profil secara aman dari disk privat.
     */
    public function getPhotoResponse(FreelancerProfile $profile): StreamedResponse
    {
        $path = $profile->foto_path;

        if (! $path || ! Storage::disk('local')->exists($path)) {
            abort(404, 'Foto profil tidak ditemukan.');
        }

        return Storage::disk('local')->response($path);
    }
}
