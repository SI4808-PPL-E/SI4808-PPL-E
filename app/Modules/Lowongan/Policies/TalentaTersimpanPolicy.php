<?php

declare(strict_types=1);

namespace App\Modules\Lowongan\Policies;

use App\Models\User;
use App\Modules\Lowongan\Models\TalentaTersimpan;

class TalentaTersimpanPolicy
{
    /**
     * Tentukan apakah pengguna boleh menelusuri talenta dan melihat daftar shortlist.
     */
    public function viewAny(User $user): bool
    {
        return $user->isKlien() && $user->klienProfile !== null;
    }

    /**
     * Tentukan apakah pengguna boleh melihat item shortlist tertentu.
     */
    public function view(User $user, TalentaTersimpan $talentaTersimpan): bool
    {
        return $user->isKlien() && $user->klienProfile?->id === $talentaTersimpan->klien_profile_id;
    }

    /**
     * Tentukan apakah pengguna boleh menyimpan talenta ke shortlist.
     */
    public function create(User $user): bool
    {
        return $user->isKlien() && $user->klienProfile !== null;
    }

    /**
     * Tentukan apakah pengguna boleh mengubah catatan pribadi pada item shortlist.
     */
    public function update(User $user, TalentaTersimpan $talentaTersimpan): bool
    {
        return $user->isKlien() && $user->klienProfile?->id === $talentaTersimpan->klien_profile_id;
    }

    /**
     * Tentukan apakah pengguna boleh menghapus talenta dari shortlist.
     */
    public function delete(User $user, TalentaTersimpan $talentaTersimpan): bool
    {
        return $user->isKlien() && $user->klienProfile?->id === $talentaTersimpan->klien_profile_id;
    }
}
