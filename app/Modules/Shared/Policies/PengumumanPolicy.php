<?php

declare(strict_types=1);

namespace App\Modules\Shared\Policies;

use App\Models\User;
use App\Modules\Pengumuman\Enums\StatusPengumuman;
use App\Modules\Pengumuman\Enums\TargetPengumuman;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\Pengumuman;
use Carbon\Carbon;

class PengumumanPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdmin();
    }

    public function create(User $user): bool
    {
        return $user->isAdmin();
    }

    public function update(User $user, Pengumuman $pengumuman): bool
    {
        return $user->isAdmin();
    }

    public function delete(User $user, Pengumuman $pengumuman): bool
    {
        return $user->isAdmin();
    }

    /**
     * Banner boleh dilihat Admin, atau pengguna yang menjadi target
     * selama pengumuman aktif dan masih dalam periode tayang.
     */
    public function viewBanner(User $user, Pengumuman $pengumuman): bool
    {
        if ($user->isAdmin()) {
            return true;
        }

        $role = $user->role instanceof Role ? $user->role->value : (string) $user->role;
        $hariIni = Carbon::today();

        return $pengumuman->status === StatusPengumuman::AKTIF->value
            && in_array($pengumuman->target, [TargetPengumuman::SEMUA->value, $role], true)
            && $pengumuman->tanggal_mulai->lte($hariIni)
            && $pengumuman->tanggal_selesai->gte($hariIni);
    }
}
