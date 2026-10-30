<?php

declare(strict_types=1);

namespace App\Modules\Profil\Services;

use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class FreelancerProfileService
{
    public function __construct(
        protected LogAktivitasService $logAktivitasService
    ) {}

    /**
     * Memperbarui bio dan/atau foto profil freelancer.
     */
    public function updateBioAndPhoto(
        FreelancerProfile $profile,
        ?string $bio,
        ?UploadedFile $photo
    ): FreelancerProfile {
        $dataLama = [
            'bio' => $profile->bio,
            'foto_path' => $profile->foto_path,
        ];

        $profile->bio = $bio;

        if ($photo !== null) {
            $oldPhoto = $profile->foto_path;

            $newPath = $photo->store('profile-photos', 'local');

            if ($newPath !== false) {
                $profile->foto_path = $newPath;

                if ($oldPhoto && Storage::disk('local')->exists($oldPhoto)) {
                    Storage::disk('local')->delete($oldPhoto);
                }
            }
        }

        $profile->save();

        $dataBaru = [
            'bio' => $profile->bio,
            'foto_path' => $profile->foto_path,
        ];

        $this->logAktivitasService->catat(
            userId: $profile->user_id,
            aksi: 'UPDATE_PROFIL_FREELANCER',
            entitas: $profile,
            dataLama: $dataLama,
            dataBaru: $dataBaru
        );

        return $profile;
    }

    /**
     * Menghapus foto profil freelancer dan kembali ke avatar default.
     */
    public function deletePhoto(FreelancerProfile $profile): FreelancerProfile
    {
        $oldPhoto = $profile->foto_path;

        if ($oldPhoto && Storage::disk('local')->exists($oldPhoto)) {
            Storage::disk('local')->delete($oldPhoto);
        }

        $dataLama = ['foto_path' => $oldPhoto];
        $profile->foto_path = null;
        $profile->save();

        $this->logAktivitasService->catat(
            userId: $profile->user_id,
            aksi: 'HAPUS_FOTO_PROFIL',
            entitas: $profile,
            dataLama: $dataLama,
            dataBaru: ['foto_path' => null]
        );

        return $profile;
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
