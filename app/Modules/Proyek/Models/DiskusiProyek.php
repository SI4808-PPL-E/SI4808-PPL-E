<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class DiskusiProyek extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $table = 'diskusi_proyek';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'proyek_id',
        'user_id',
        'parent_id',
        'pesan',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'deleted_at' => 'datetime',
        ];
    }

    public function proyek(): BelongsTo
    {
        return $this->belongsTo(Proyek::class, 'proyek_id');
    }

    /**
     * Penulis pesan. user_id merujuk tabel users (kesepakatan tim:
     * kepemilikan pesan dicek lewat users.id, bukan profile id).
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(self::class, 'parent_id');
    }

    public function replies(): HasMany
    {
        return $this->hasMany(self::class, 'parent_id');
    }

    public function isReply(): bool
    {
        return $this->parent_id !== null;
    }

    /**
     * Penanda "diubah" diturunkan dari updated_at > created_at tanpa kolom baru.
     * ASUMSI TIM (bukan dari proposal); lihat log PBI-M5-03.
     */
    public function isDiubah(): bool
    {
        return $this->created_at !== null
            && $this->updated_at !== null
            && $this->updated_at->gt($this->created_at);
    }
}
