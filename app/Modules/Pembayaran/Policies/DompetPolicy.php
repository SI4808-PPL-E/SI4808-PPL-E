<?php

declare(strict_types=1);

namespace App\Modules\Pembayaran\Policies;

use App\Models\User;

/**
 * PBI-M6-04 — Hak akses dompet virtual.
 * Freelancer hanya mengakses dompet miliknya sendiri (dompet ditentukan dari profil
 * pengguna yang login, bukan dari parameter URL). Admin hanya memantau (read-only).
 */
class DompetPolicy
{
    /**
     * Freelancer berprofil boleh melihat dompet miliknya dan menarik saldo (UC-30).
     */
    public function kelola(User $user): bool
    {
        return $user->isFreelancer() && $user->freelancerProfile !== null;
    }

    /**
     * Admin memantau seluruh dompet dan riwayat mutasinya.
     */
    public function pantau(User $user): bool
    {
        return $user->isAdmin();
    }
}
