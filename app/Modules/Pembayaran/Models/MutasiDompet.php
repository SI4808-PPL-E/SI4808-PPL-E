<?php

declare(strict_types=1);

namespace App\Modules\Pembayaran\Models;

use App\Modules\Pembayaran\Enums\TipeMutasi;
use Database\Factories\MutasiDompetFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Baris mutasi dompet (PBI-M6-04). Dibuat otomatis oleh DompetService; tidak pernah
 * diubah atau dihapus agar riwayat saldo (saldo_sesudah) tetap dapat ditelusuri.
 */
class MutasiDompet extends Model
{
    /** @use HasFactory<MutasiDompetFactory> */
    use HasFactory;

    protected $table = 'mutasi_dompet';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'dompet_id',
        'invoice_id',
        'tipe',
        'nominal',
        'saldo_sesudah',
        'keterangan',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'tipe' => TipeMutasi::class,
            'nominal' => 'decimal:2',
            'saldo_sesudah' => 'decimal:2',
        ];
    }

    /**
     * Dompet tempat mutasi terjadi.
     *
     * @return BelongsTo<Dompet, $this>
     */
    public function dompet(): BelongsTo
    {
        return $this->belongsTo(Dompet::class, 'dompet_id');
    }

    /**
     * Tagihan sumber dana (hanya untuk kredit pelepasan dana).
     *
     * @return BelongsTo<Invoice, $this>
     */
    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class, 'invoice_id');
    }

    /**
     * Factory model berada di database/factories, bukan di namespace modul.
     */
    protected static function newFactory(): MutasiDompetFactory
    {
        return MutasiDompetFactory::new();
    }
}
