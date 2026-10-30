<?php

declare(strict_types=1);

namespace App\Modules\Shared\Enums;

enum StatusAkun: string
{
    case AKTIF = 'Aktif';
    case NONAKTIF = 'Nonaktif';
}
