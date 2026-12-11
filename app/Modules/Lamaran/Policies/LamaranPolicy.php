<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Policies;

use App\Models\User;
use App\Modules\Lamaran\Models\Lamaran;
use Illuminate\Support\Facades\DB;

class LamaranPolicy
{
    public function viewApplicantLowongan(User $user): bool
    {
        return $this->klienProfileId($user) !== null;
    }

    public function viewApplicants(User $user, int $lowonganId): bool
    {
        $klienProfileId = $this->klienProfileId($user);

        return $klienProfileId !== null
            && DB::table('lowongan')
                ->where('id', $lowonganId)
                ->where('klien_profile_id', $klienProfileId)
                ->whereNull('deleted_at')
                ->exists();
    }

    public function viewApplicant(User $user, Lamaran $lamaran, int $lowonganId): bool
    {
        return (int) $lamaran->lowongan_id === $lowonganId
            && $this->viewApplicants($user, $lowonganId);
    }

    public function updateStatus(User $user, Lamaran $lamaran, int $lowonganId): bool
    {
        return $this->viewApplicant($user, $lamaran, $lowonganId);
    }

    public function tarik(User $user, Lamaran $lamaran): bool
    {
        return $user->isFreelancer()
            && $user->freelancerProfile?->id === $lamaran->freelancer_profile_id;
    }

    public function respondToAcceptance(User $user, Lamaran $lamaran): bool
    {
        return $user->isFreelancer()
            && (int) ($user->freelancerProfile?->getKey() ?? 0) === (int) $lamaran->freelancer_profile_id;
    }

    private function klienProfileId(User $user): ?int
    {
        if (! $user->isKlien()) {
            return null;
        }

        $user->loadMissing('klienProfile');
        $profileId = $user->klienProfile?->getKey();

        return $profileId === null ? null : (int) $profileId;
    }
}
