<?php

declare(strict_types=1);

namespace App\Modules\Keahlian\Policies;

use App\Models\User;
use App\Modules\Lamaran\Enums\StatusLamaran;
use App\Modules\Profil\Models\FreelancerProfile;
use Illuminate\Support\Facades\DB;

class FreelancerCvPolicy
{
    public function view(User $user, FreelancerProfile $profile): bool
    {
        if ($user->isAdmin() || ($user->isFreelancer() && $user->id === $profile->user_id)) {
            return true;
        }

        if (! $user->isKlien() || ! $user->klienProfile) {
            return false;
        }

        return DB::table('lamaran')
            ->join('lowongan', 'lowongan.id', '=', 'lamaran.lowongan_id')
            ->where('lamaran.freelancer_profile_id', $profile->getKey())
            ->where('lowongan.klien_profile_id', $user->klienProfile->getKey())
            ->whereIn('lamaran.status', [
                StatusLamaran::DIKIRIM->value,
                StatusLamaran::UNDER_REVIEW->value,
                StatusLamaran::ACCEPTED->value,
            ])
            ->exists();
    }
}
