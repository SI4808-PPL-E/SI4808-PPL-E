<?php

declare(strict_types=1);

namespace App\Modules\Pembayaran\Enums;

/**
 * Status tagihan escrow (docs/modul-6.md, Aturan Transaksi Keuangan butir 5).
 */
enum StatusInvoice: string
{
    case BELUM_DIBAYAR = 'Belum Dibayar';
    case DANA_DITAHAN = 'Dana Ditahan';
    case DILEPAS = 'Dilepas';
    case DIKEMBALIKAN = 'Dikembalikan';
    case DIBATALKAN = 'Dibatalkan';
    // Revisi KE-28: dana dibagi atas keputusan kendala Bagi Dana (Freelancer dan Klien).
    case DIBAGI = 'Dibagi';
}
