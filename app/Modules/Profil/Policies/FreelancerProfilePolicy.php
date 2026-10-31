<?php

declare(strict_types=1);

namespace App\Modules\Profil\Policies;

use App\Models\User;
use App\Modules\Profil\Models\FreelancerProfile;

class FreelancerProfilePolicy
{
    /**
     * Determine whether the user can view the profile.
     */
    public function view(User $user, FreelancerProfile $profile): bool
    {
        return true;
    }

    /**
     * Determine whether the user can update the profile.
     */
    public function update(User $user, FreelancerProfile $profile): bool
    {
        return $user->isFreelancer() && $user->id === $profile->user_id;
    }

    /**
     * Determine whether the user can manage child items (education, experience, portfolio).
     */
    public function manage(User $user, FreelancerProfile $profile): bool
    {
        return $user->isFreelancer() && $user->id === $profile->user_id;
    }
}
