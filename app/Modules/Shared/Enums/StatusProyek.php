<?php

declare(strict_types=1);

namespace App\Modules\Shared\Enums;

enum StatusProyek: string
{
    case MENUNGGU_PENDANAAN = 'Menunggu Pendanaan';
    case BERJALAN = 'Berjalan';
    case SELESAI = 'Selesai';
    case DIBATALKAN = 'Dibatalkan';
    case DIHENTIKAN = 'Dihentikan';
}
