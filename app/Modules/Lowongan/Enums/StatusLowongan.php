<?php

declare(strict_types=1);

namespace App\Modules\Lowongan\Enums;

enum StatusLowongan: string
{
    case DRAF = 'draf';
    case AKTIF = 'aktif';
    case DITUTUP = 'ditutup';
    case DIBATALKAN = 'dibatalkan';
}
