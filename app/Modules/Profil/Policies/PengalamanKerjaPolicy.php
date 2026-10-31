<?php

declare(strict_types=1);

namespace App\Modules\Profil\Policies;

use App\Models\User;
use App\Modules\Profil\Models\PengalamanKerja;

class PengalamanKerjaPolicy
{
    /**
     * Determine whether the user can update the work experience entry.
     */
    public function update(User $user, PengalamanKerja $pengalaman): bool
    {
        return $user->isFreelancer()
            && $user->id === $pengalaman->freelancerProfile?->user_id;
    }

    /**
     * Determine whether the user can delete the work experience entry.
     */
    public function delete(User $user, PengalamanKerja $pengalaman): bool
    {
        return $user->isFreelancer()
            && $user->id === $pengalaman->freelancerProfile?->user_id;
    }
}
