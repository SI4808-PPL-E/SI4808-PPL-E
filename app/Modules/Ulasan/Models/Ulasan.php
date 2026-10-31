<?php

declare(strict_types=1);

namespace App\Modules\Ulasan\Models;

use App\Models\User;
use App\Modules\Proyek\Models\Proyek;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Ulasan extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'ulasan';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'proyek_id',
        'pemberi_id',
        'penerima_id',
        'rating',
        'komentar',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'rating' => 'integer',
        ];
    }

    public function proyek(): BelongsTo
    {
        return $this->belongsTo(Proyek::class, 'proyek_id');
    }

    public function pemberi(): BelongsTo
    {
        return $this->belongsTo(User::class, 'pemberi_id');
    }

    public function penerima(): BelongsTo
    {
        return $this->belongsTo(User::class, 'penerima_id');
    }

    /**
     * Ulasan masih boleh disunting selama belum lewat batas hari sejak pertama dikirim.
     */
    public function bisaDisunting(int $batasHari): bool
    {
        return $this->created_at !== null
            && now()->lessThanOrEqualTo($this->created_at->copy()->addDays($batasHari));
    }
}
