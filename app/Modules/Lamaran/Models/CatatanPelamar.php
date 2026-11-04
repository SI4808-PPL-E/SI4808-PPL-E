<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Models;

use App\Modules\Profil\Models\KlienProfile;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CatatanPelamar extends Model
{
    protected $table = 'catatan_pelamar';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'lamaran_id',
        'klien_profile_id',
        'isi',
        'waktu_ubah',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'waktu_ubah' => 'datetime',
        ];
    }

    public function lamaran(): BelongsTo
    {
        return $this->belongsTo(Lamaran::class, 'lamaran_id');
    }

    public function klienProfile(): BelongsTo
    {
        return $this->belongsTo(KlienProfile::class, 'klien_profile_id');
    }
}
