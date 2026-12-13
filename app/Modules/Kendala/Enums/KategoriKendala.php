<?php

declare(strict_types=1);

namespace App\Modules\Kendala\Enums;

/**
 * Kategori kendala yang dipilih Klien (UC-31).
 *
 * Disimpan sebagai enum karena ConfigurationService belum memiliki master data
 * kategori kendala. Usulan master data tercatat di log PBI-M6-05 untuk Noval/PM.
 */
enum KategoriKendala: string
{
    case KUALITAS_HASIL_KERJA = 'Kualitas Hasil Kerja';
    case KETERLAMBATAN_PENGERJAAN = 'Keterlambatan Pengerjaan';
    case KOMUNIKASI = 'Komunikasi';
    case KETIDAKSESUAIAN_LINGKUP = 'Ketidaksesuaian Lingkup';
    case LAINNYA = 'Lainnya';

    /**
     * Nilai string seluruh kategori, untuk validasi dan opsi formulir.
     *
     * @return list<string>
     */
    public static function nilai(): array
    {
        return array_map(fn (self $kategori): string => $kategori->value, self::cases());
    }
}
