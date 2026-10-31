<?php

declare(strict_types=1);

namespace App\Modules\Profil\Policies;

use App\Models\User;
use App\Modules\Profil\Models\Portofolio;

class PortofolioPolicy
{
    /**
     * Determine whether the user can view the portfolio / file.
     */
    public function view(User $user, Portofolio $portofolio): bool
    {
        return true;
    }

    /**
     * Determine whether the user can update the portfolio.
     */
    public function update(User $user, Portofolio $portofolio): bool
    {
        return $user->isFreelancer()
            && $user->id === $portofolio->freelancerProfile?->user_id;
    }

    /**
     * Determine whether the user can delete the portfolio.
     */
    public function delete(User $user, Portofolio $portofolio): bool
    {
        return $user->isFreelancer()
            && $user->id === $portofolio->freelancerProfile?->user_id;
    }
}
