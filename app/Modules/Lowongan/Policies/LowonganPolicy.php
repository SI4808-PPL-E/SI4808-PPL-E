<?php

declare(strict_types=1);

namespace App\Modules\Lowongan\Policies;

use App\Models\User;
use App\Modules\Lowongan\Models\Lowongan;

class LowonganPolicy
{
    /**
     * Tentukan apakah pengguna boleh melihat daftar lowongan klien miliknya.
     */
    public function viewAny(User $user): bool
    {
        return $user->isKlien() && $user->klienProfile !== null;
    }

    /**
     * Tentukan apakah pengguna boleh melihat detail lowongan tertentu.
     */
    public function view(?User $user, Lowongan $lowongan): bool
    {
        // Lowongan aktif dan tidak di-soft-delete dapat dilihat siapa saja
        if ($lowongan->isAktif() && ! $lowongan->trashed()) {
            return true;
        }

        if ($user === null) {
            return false;
        }

        if ($user->isAdmin()) {
            return true;
        }

        return $user->isKlien() && $user->klienProfile?->id === $lowongan->klien_profile_id;
    }

    /**
     * Tentukan apakah pengguna boleh membuat lowongan baru.
     */
    public function create(User $user): bool
    {
        return $user->isKlien() && $user->klienProfile !== null;
    }

    /**
     * Tentukan apakah pengguna boleh mengubah detail lowongan.
     */
    public function update(User $user, Lowongan $lowongan): bool
    {
        return $user->isKlien() && $user->klienProfile?->id === $lowongan->klien_profile_id;
    }

    /**
     * Tentukan apakah pengguna boleh menghapus (soft delete) lowongan.
     */
    public function delete(User $user, Lowongan $lowongan): bool
    {
        return $user->isKlien() && $user->klienProfile?->id === $lowongan->klien_profile_id;
    }

    /**
     * Tentukan apakah pengguna boleh menutup lowongan.
     */
    public function close(User $user, Lowongan $lowongan): bool
    {
        return $user->isKlien() && $user->klienProfile?->id === $lowongan->klien_profile_id;
    }

    /**
     * Tentukan apakah pengguna boleh membatalkan lowongan.
     */
    public function cancel(User $user, Lowongan $lowongan): bool
    {
        return $user->isKlien() && $user->klienProfile?->id === $lowongan->klien_profile_id;
    }

    /**
     * Tentukan apakah pengguna boleh menggandakan lowongan menjadi draf baru.
     */
    public function duplicate(User $user, Lowongan $lowongan): bool
    {
        return $user->isKlien() && $user->klienProfile?->id === $lowongan->klien_profile_id;
    }
}
