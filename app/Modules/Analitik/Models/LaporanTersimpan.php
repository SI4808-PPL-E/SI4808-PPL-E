<?php

declare(strict_types=1);

namespace App\Modules\Analitik\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LaporanTersimpan extends Model
{
    protected $table = 'laporan_tersimpan';

    protected $fillable = [
        'admin_id',
        'nama',
        'filter',
        'periode',
    ];

    protected function casts(): array
    {
        return [
            'filter' => 'array',
            'periode' => 'array',
        ];
    }

    public function admin(): BelongsTo
    {
        return $this->belongsTo(User::class, 'admin_id');
    }
}
