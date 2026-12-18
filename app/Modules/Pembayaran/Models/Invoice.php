<?php

declare(strict_types=1);

namespace App\Modules\Pembayaran\Models;

use App\Modules\Pembayaran\Enums\StatusInvoice;
use App\Modules\Proyek\Models\Proyek;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Tagihan escrow (PBI-M6-03). Status hanya diubah lewat TagihanEscrowService.
 */
class Invoice extends Model
{
    protected $table = 'invoice';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'proyek_id',
        'nominal_proyek',
        'persen_biaya_klien',
        'biaya_klien',
        'persen_biaya_freelancer',
        'biaya_freelancer',
        'total',
        'jatuh_tempo',
        'waktu_bayar',
        'waktu_lepas',
        'waktu_kembali',
        'waktu_batal',
        'diarsipkan_pada',
        'status',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'nominal_proyek' => 'decimal:2',
            'persen_biaya_klien' => 'decimal:2',
            'biaya_klien' => 'decimal:2',
            'persen_biaya_freelancer' => 'decimal:2',
            'biaya_freelancer' => 'decimal:2',
            'total' => 'decimal:2',
            'jatuh_tempo' => 'datetime',
            'waktu_bayar' => 'datetime',
            'waktu_lepas' => 'datetime',
            'waktu_kembali' => 'datetime',
            'waktu_batal' => 'datetime',
            'diarsipkan_pada' => 'datetime',
            'status' => StatusInvoice::class,
        ];
    }

    public function proyek(): BelongsTo
    {
        return $this->belongsTo(Proyek::class, 'proyek_id');
    }

    public function lewatJatuhTempo(): bool
    {
        return $this->jatuh_tempo !== null && now()->greaterThan($this->jatuh_tempo);
    }

    /**
     * Potret tagihan untuk data_lama/data_baru di log_aktivitas.
     *
     * @return array<string, mixed>
     */
    public function dataAudit(): array
    {
        return [
            'proyek_id' => $this->proyek_id,
            'status' => $this->status?->value,
            'nominal_proyek' => $this->nominal_proyek,
            'persen_biaya_klien' => $this->persen_biaya_klien,
            'biaya_klien' => $this->biaya_klien,
            'persen_biaya_freelancer' => $this->persen_biaya_freelancer,
            'biaya_freelancer' => $this->biaya_freelancer,
            'total' => $this->total,
            'jatuh_tempo' => $this->jatuh_tempo?->toISOString(),
            'waktu_bayar' => $this->waktu_bayar?->toISOString(),
            'waktu_lepas' => $this->waktu_lepas?->toISOString(),
            'waktu_kembali' => $this->waktu_kembali?->toISOString(),
            'waktu_batal' => $this->waktu_batal?->toISOString(),
        ];
    }
}
