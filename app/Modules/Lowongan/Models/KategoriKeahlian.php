<?php

declare(strict_types=1);

namespace App\Modules\Lowongan\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class KategoriKeahlian extends Model
{
    use HasFactory;

    protected $table = 'kategori_keahlian';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'nama',
        'aktif',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'aktif' => 'boolean',
        ];
    }

    /**
     * Scope untuk kategori yang berstatus aktif.
     *
     * @param  Builder<static>  $query
     */
    public function scopeAktif(Builder $query): Builder
    {
        return $query->where('aktif', true);
    }

    /**
     * Relasi ke seluruh lowongan dalam kategori ini.
     */
    public function lowongan(): HasMany
    {
        return $this->hasMany(Lowongan::class, 'kategori_id');
    }
}
