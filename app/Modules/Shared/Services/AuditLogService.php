<?php

declare(strict_types=1);

namespace App\Modules\Shared\Services;

use App\Modules\Shared\Models\LogAktivitas;
use Illuminate\Database\Eloquent\Model;

class AuditLogService
{
    public function catat(
        ?int $userId,
        string $aksi,
        Model $entitas,
        ?array $dataLama = null,
        ?array $dataBaru = null
    ): void {
        LogAktivitas::create([
            'user_id' => $userId,
            'aksi' => $aksi,
            'entitas_tipe' => get_class($entitas),
            'entitas_id' => $entitas->getKey(),
            'data_lama' => $dataLama,
            'data_baru' => $dataBaru,
        ]);
    }
}
