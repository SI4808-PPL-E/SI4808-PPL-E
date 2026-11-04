<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Policies;

use App\Models\User;
use App\Modules\Lamaran\Models\Lamaran;

class LamaranPolicy
{
    public function tarik(User $user, Lamaran $lamaran): bool
    {
        return $user->isFreelancer()
            && $user->freelancerProfile?->id === $lamaran->freelancer_profile_id;
    }
}
