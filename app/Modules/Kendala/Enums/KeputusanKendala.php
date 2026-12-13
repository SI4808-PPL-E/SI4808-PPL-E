<?php

declare(strict_types=1);

namespace App\Modules\Kendala\Enums;

/**
 * Keputusan Admin atas laporan kendala (UC-32).
 * Kembalikan Dana: proyek Dihentikan, tagihan Dikembalikan.
 * Lanjutkan Proyek: proyek dan tagihan tidak berubah.
 */
enum KeputusanKendala: string
{
    case KEMBALIKAN_DANA = 'Kembalikan Dana';
    case LANJUTKAN_PROYEK = 'Lanjutkan Proyek';

    /**
     * Nilai string seluruh keputusan, untuk validasi dan opsi formulir.
     *
     * @return list<string>
     */
    public static function nilai(): array
    {
        return array_map(fn (self $keputusan): string => $keputusan->value, self::cases());
    }
}
