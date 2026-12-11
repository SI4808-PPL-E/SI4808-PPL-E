<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Policies;

use App\Models\User;
use App\Modules\Lamaran\Enums\StatusUndanganLowongan;
use App\Modules\Lamaran\Models\UndanganLowongan;
use App\Modules\Shared\Enums\StatusAkun;

class UndanganLowonganPolicy
{
    public function viewSent(User $user): bool
    {
        return $this->klienProfileId($user) !== null;
    }

    public function viewIncoming(User $user): bool
    {
        return $this->freelancerProfileId($user) !== null;
    }

    public function create(User $user): bool
    {
        return $this->klienProfileId($user) !== null;
    }

    public function update(User $user, UndanganLowongan $undangan): bool
    {
        return $this->klienProfileId($user) === (int) $undangan->klien_profile_id
            && $undangan->status === StatusUndanganLowongan::MENUNGGU;
    }

    public function delete(User $user, UndanganLowongan $undangan): bool
    {
        return $this->update($user, $undangan);
    }

    public function respond(User $user, UndanganLowongan $undangan): bool
    {
        return $this->freelancerProfileId($user) === (int) $undangan->freelancer_profile_id
            && $undangan->status === StatusUndanganLowongan::MENUNGGU;
    }

    private function klienProfileId(User $user): ?int
    {
        if (! $user->isKlien()) {
            return null;
        }

        $profileId = $user->loadMissing('klienProfile')->klienProfile?->getKey();

        return $profileId === null ? null : (int) $profileId;
    }

    private function freelancerProfileId(User $user): ?int
    {
        if (! $user->isFreelancer()) {
            return null;
        }

        $profile = $user->loadMissing('freelancerProfile')->freelancerProfile;
        if (
            $user->status !== StatusAkun::AKTIF
            || $profile === null
            || $profile->status_verifikasi !== 'Terverifikasi'
        ) {
            return null;
        }

        return (int) $profile->getKey();
    }
}
