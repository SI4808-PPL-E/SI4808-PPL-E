<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RencanaKerja extends Model
{
    protected $table = 'rencana_kerja';

    protected $fillable = [
        'proyek_id', 'jenis', 'hasil_utama', 'batas_lingkup', 'acuan', 'status', 'catatan_revisi', 'item', 'diterapkan_pada',
    ];

    protected function casts(): array
    {
        return ['item' => 'array', 'diterapkan_pada' => 'datetime'];
    }

    public function versiDraf(): string
    {
        return hash('sha256', json_encode(
            $this->only(['jenis', 'hasil_utama', 'batas_lingkup', 'acuan', 'item']),
            JSON_THROW_ON_ERROR
        ));
    }

    public function proyek(): BelongsTo
    {
        return $this->belongsTo(Proyek::class, 'proyek_id');
    }
}
