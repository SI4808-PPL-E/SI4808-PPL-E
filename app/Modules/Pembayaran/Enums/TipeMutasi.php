<?php

declare(strict_types=1);

namespace App\Modules\Pembayaran\Enums;

/**
 * Tipe mutasi dompet (docs/modul-6.md, skema mutasi_dompet).
 * Kredit: pelepasan dana escrow. Debit: tarik saldo (simulasi).
 */
enum TipeMutasi: string
{
    case KREDIT = 'kredit';
    case DEBIT = 'debit';
}
