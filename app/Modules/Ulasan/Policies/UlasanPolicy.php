<?php

declare(strict_types=1);

namespace App\Modules\Ulasan\Policies;

use App\Models\User;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Ulasan\Models\Ulasan;
use App\Modules\Ulasan\Services\UlasanService;

class UlasanPolicy
{
    public function __construct(
        protected UlasanService $ulasanService
    ) {}

    public function viewAny(User $user): bool
    {
        return $user->isAdmin();
    }

    /**
     * Hanya Klien atau Freelancer yang menjadi pihak proyek yang boleh mengulas.
     */
    public function create(User $user, Proyek $proyek): bool
    {
        return $this->ulasanService->adalahPihakProyek($user, $proyek);
    }

    public function update(User $user, Ulasan $ulasan): bool
    {
        return $user->id === $ulasan->pemberi_id;
    }

    public function delete(User $user, Ulasan $ulasan): bool
    {
        return $user->isAdmin();
    }
}
