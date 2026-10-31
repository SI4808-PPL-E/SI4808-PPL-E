<?php

declare(strict_types=1);

namespace App\Modules\Pengumuman\Enums;

enum StatusPengumuman: string
{
    case AKTIF = 'Aktif';
    case NONAKTIF = 'Nonaktif';
}
