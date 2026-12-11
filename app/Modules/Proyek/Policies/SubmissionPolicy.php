<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Policies;

use App\Models\User;
use App\Modules\Proyek\Models\Proyek;

class SubmissionPolicy
{
    public function viewAny(User $user, Proyek $proyek): bool
    {
        return $this->create($user, $proyek) || $this->requestRevision($user, $proyek);
    }

    public function create(User $user, Proyek $proyek): bool
    {
        return $user->isFreelancer() && $user->freelancerProfile?->id === $proyek->freelancer_profile_id;
    }

    public function requestRevision(User $user, Proyek $proyek): bool
    {
        return $user->isKlien() && $user->klienProfile?->id === $proyek->klien_profile_id;
    }
}
