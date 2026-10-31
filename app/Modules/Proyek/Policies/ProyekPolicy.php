<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Policies;

use App\Models\User;
use App\Modules\Proyek\Models\Proyek;

class ProyekPolicy
{
    /**
     * Tentukan apakah pengguna boleh melihat ruang kerja proyek.
     */
    public function view(User $user, Proyek $proyek): bool
    {
        if ($user->isAdmin()) {
            return true;
        }

        if ($user->isKlien() && $user->klienProfile?->id === $proyek->klien_profile_id) {
            return true;
        }

        if ($user->isFreelancer() && $user->freelancerProfile?->id === $proyek->freelancer_profile_id) {
            return true;
        }

        return false;
    }

    /**
     * Tentukan apakah pengguna boleh mengelola task (hanya Klien pemilik).
     */
    public function manageTask(User $user, Proyek $proyek): bool
    {
        return $user->isKlien() && $user->klienProfile?->id === $proyek->klien_profile_id;
    }
}

