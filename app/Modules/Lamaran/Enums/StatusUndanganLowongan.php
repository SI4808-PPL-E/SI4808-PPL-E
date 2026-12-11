<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Enums;

enum StatusUndanganLowongan: string
{
    case MENUNGGU = 'Menunggu';
    case DITERIMA = 'Diterima';
    case DITOLAK = 'Ditolak';
    case DIBATALKAN = 'Dibatalkan';
}
