<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Policies;

use App\Models\User;
use App\Modules\Proyek\Models\Milestone;
use App\Modules\Proyek\Models\Proyek;

class MilestonePolicy
{
    /**
     * Hanya Klien pemilik yang boleh membuat task baru.
     */
    public function create(User $user, Proyek $proyek): bool
    {
        return $user->isKlien() && $user->klienProfile?->id === $proyek->klien_profile_id;
    }

    /**
     * Hanya Klien pemilik yang boleh mengubah task.
     */
    public function update(User $user, Milestone $milestone): bool
    {
        return $user->isKlien() && $user->klienProfile?->id === $milestone->proyek->klien_profile_id;
    }

    /**
     * Hanya Klien pemilik yang boleh menghapus task.
     */
    public function delete(User $user, Milestone $milestone): bool
    {
        return $user->isKlien() && $user->klienProfile?->id === $milestone->proyek->klien_profile_id;
    }

    /**
     * Hanya Freelancer pemilik proyek yang boleh menandai task menjadi Done.
     */
    public function tandaiDone(User $user, Milestone $milestone): bool
    {
        return $user->isFreelancer() && $user->freelancerProfile?->id === $milestone->proyek->freelancer_profile_id;
    }
}

