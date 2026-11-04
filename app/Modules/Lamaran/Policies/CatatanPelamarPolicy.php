<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Policies;

use App\Models\User;
use App\Modules\Lamaran\Models\CatatanPelamar;
use App\Modules\Lamaran\Models\Lamaran;
use Illuminate\Support\Facades\DB;

class CatatanPelamarPolicy
{
    public function create(User $user, Lamaran $lamaran, int $lowonganId): bool
    {
        $klienProfileId = $this->klienProfileId($user);

        return $klienProfileId !== null
            && (int) $lamaran->lowongan_id === $lowonganId
            && $this->ownsLamaran($klienProfileId, (int) $lamaran->getKey());
    }

    public function update(User $user, CatatanPelamar $catatan, Lamaran $lamaran, int $lowonganId): bool
    {
        return $this->ownsCatatan($user, $catatan, $lamaran, $lowonganId);
    }

    public function delete(User $user, CatatanPelamar $catatan, Lamaran $lamaran, int $lowonganId): bool
    {
        return $this->ownsCatatan($user, $catatan, $lamaran, $lowonganId);
    }

    private function ownsCatatan(
        User $user,
        CatatanPelamar $catatan,
        Lamaran $lamaran,
        int $lowonganId
    ): bool {
        $klienProfileId = $this->klienProfileId($user);

        return $klienProfileId !== null
            && (int) $catatan->lamaran_id === (int) $lamaran->getKey()
            && (int) $catatan->klien_profile_id === $klienProfileId
            && (int) $lamaran->lowongan_id === $lowonganId
            && $this->ownsLamaran($klienProfileId, (int) $lamaran->getKey());
    }

    private function ownsLamaran(int $klienProfileId, int $lamaranId): bool
    {
        return DB::table('lamaran')
            ->join('lowongan', 'lowongan.id', '=', 'lamaran.lowongan_id')
            ->where('lamaran.id', $lamaranId)
            ->where('lowongan.klien_profile_id', $klienProfileId)
            ->whereNull('lowongan.deleted_at')
            ->exists();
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
