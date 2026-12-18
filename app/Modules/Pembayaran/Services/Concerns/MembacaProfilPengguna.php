<?php

declare(strict_types=1);

namespace App\Modules\Pembayaran\Services\Concerns;

use App\Models\User;

/**
 * ID profil sesuai peran pengguna, atau null bila perannya lain atau profilnya belum ada.
 * Dipakai service Modul 6 untuk membatasi data ke pemilik proyek.
 */
trait MembacaProfilPengguna
{
    private function idProfilKlien(User $user): ?int
    {
        return $user->isKlien() ? $user->klienProfile?->id : null;
    }

    private function idProfilFreelancer(User $user): ?int
    {
        return $user->isFreelancer() ? $user->freelancerProfile?->id : null;
    }
}
