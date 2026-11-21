<?php

declare(strict_types=1);

namespace App\Modules\Verifikasi\Policies;

use App\Models\User;
use App\Modules\Verifikasi\Enums\StatusPengajuan;
use App\Modules\Verifikasi\Models\PengajuanVerifikasi;

class PengajuanVerifikasiPolicy
{
    /**
     * Hanya Freelancer yang dapat mengajukan verifikasi.
     */
    public function create(User $user): bool
    {
        return $user->isFreelancer();
    }

    /**
     * Freelancer hanya dapat membatalkan pengajuannya sendiri
     * dan hanya selama status masih Pending.
     */
    public function cancel(User $user, PengajuanVerifikasi $pengajuan): bool
    {
        return $user->isFreelancer()
            && $pengajuan->freelancerProfile?->user_id === $user->id
            && $pengajuan->status === StatusPengajuan::PENDING;
    }
}
