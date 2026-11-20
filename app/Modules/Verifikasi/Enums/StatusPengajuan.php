<?php

declare(strict_types=1);

namespace App\Modules\Verifikasi\Enums;

enum StatusPengajuan: string
{
    case PENDING = 'Pending';
    case APPROVED = 'Approved';
    case REJECTED = 'Rejected';
    case DIBATALKAN = 'Dibatalkan';
}
