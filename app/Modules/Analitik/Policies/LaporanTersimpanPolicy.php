<?php

declare(strict_types=1);

namespace App\Modules\Analitik\Policies;

use App\Models\User;
use App\Modules\Analitik\Models\LaporanTersimpan;

class LaporanTersimpanPolicy
{
    public function view(User $user, LaporanTersimpan $laporan): bool
    {
        return $user->isAdmin() && $laporan->admin_id === $user->id;
    }

    public function update(User $user, LaporanTersimpan $laporan): bool
    {
        return $this->view($user, $laporan);
    }

    public function delete(User $user, LaporanTersimpan $laporan): bool
    {
        return $this->view($user, $laporan);
    }
}
