<?php

declare(strict_types=1);

namespace App\Modules\Konfigurasi\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class JenisDokumen extends Model
{
    protected $table = 'jenis_dokumen';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'nama',
        'jalur',
        'wajib',
        'kelompok_alternatif',
        'aktif',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'wajib' => 'boolean',
            'aktif' => 'boolean',
        ];
    }

    /**
     * @param  Builder<static>  $query
     */
    public function scopeAktif(Builder $query): Builder
    {
        return $query->where('aktif', true);
    }
}
