<?php

declare(strict_types=1);

namespace App\Modules\Verifikasi\Models;

use App\Modules\Konfigurasi\Models\JenisDokumen;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DokumenVerifikasi extends Model
{
    protected $table = 'dokumen_verifikasi';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'pengajuan_verifikasi_id',
        'jenis_dokumen_id',
        'file_path',
        'kedaluwarsa',
        'kedaluwarsa_ditandai_pada',
        'lewat_retensi_ditandai_pada',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'kedaluwarsa' => 'date',
            'kedaluwarsa_ditandai_pada' => 'datetime',
            'lewat_retensi_ditandai_pada' => 'datetime',
        ];
    }

    public function pengajuan(): BelongsTo
    {
        return $this->belongsTo(PengajuanVerifikasi::class, 'pengajuan_verifikasi_id');
    }

    public function jenisDokumen(): BelongsTo
    {
        return $this->belongsTo(JenisDokumen::class, 'jenis_dokumen_id');
    }
}
