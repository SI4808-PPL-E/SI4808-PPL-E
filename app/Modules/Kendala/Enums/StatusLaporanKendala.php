<?php

declare(strict_types=1);

namespace App\Modules\Kendala\Enums;

/**
 * Status laporan kendala (docs/modul-6.md, skema laporan_kendala).
 * Alur: Dilaporkan -> Diproses -> Selesai.
 */
enum StatusLaporanKendala: string
{
    case DILAPORKAN = 'Dilaporkan';
    case DIPROSES = 'Diproses';
    case SELESAI = 'Selesai';

    /**
     * Status yang masih menunggu keputusan Admin (laporan aktif).
     *
     * @return list<self>
     */
    public static function aktif(): array
    {
        return [self::DILAPORKAN, self::DIPROSES];
    }

    /**
     * Nilai string seluruh status, untuk validasi dan filter.
     *
     * @return list<string>
     */
    public static function nilai(): array
    {
        return array_map(fn (self $status): string => $status->value, self::cases());
    }
}
