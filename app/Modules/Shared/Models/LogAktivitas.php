<?php

declare(strict_types=1);

namespace App\Modules\Shared\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LogAktivitas extends Model
{
    use HasFactory;

    public const UPDATED_AT = null;

    protected $table = 'log_aktivitas';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'aksi',
        'entitas_tipe',
        'entitas_id',
        'data_lama',
        'data_baru',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'entitas_id' => 'integer',
            'data_lama' => 'array',
            'data_baru' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
