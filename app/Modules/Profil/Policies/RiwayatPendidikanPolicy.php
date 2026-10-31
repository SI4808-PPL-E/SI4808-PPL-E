<?php

declare(strict_types=1);

namespace App\Modules\Profil\Policies;

use App\Models\User;
use App\Modules\Profil\Models\RiwayatPendidikan;

class RiwayatPendidikanPolicy
{
    /**
     * Determine whether the user can update the education entry.
     */
    public function update(User $user, RiwayatPendidikan $pendidikan): bool
    {
        return $user->isFreelancer()
            && $user->id === $pendidikan->freelancerProfile?->user_id;
    }

    /**
     * Determine whether the user can delete the education entry.
     */
    public function delete(User $user, RiwayatPendidikan $pendidikan): bool
    {
        return $user->isFreelancer()
            && $user->id === $pendidikan->freelancerProfile?->user_id;
    }
}
