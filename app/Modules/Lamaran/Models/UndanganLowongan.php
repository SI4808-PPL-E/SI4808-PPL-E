<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Models;

use App\Modules\Lamaran\Enums\StatusUndanganLowongan;
use App\Modules\Lowongan\Models\Lowongan;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UndanganLowongan extends Model
{
    protected $table = 'undangan_lowongan';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'lowongan_id',
        'klien_profile_id',
        'freelancer_profile_id',
        'pesan',
        'status',
        'alasan_tolak',
        'waktu_respons',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => StatusUndanganLowongan::class,
            'waktu_respons' => 'datetime',
        ];
    }

    public function lowongan(): BelongsTo
    {
        return $this->belongsTo(Lowongan::class, 'lowongan_id');
    }

    public function klienProfile(): BelongsTo
    {
        return $this->belongsTo(KlienProfile::class, 'klien_profile_id');
    }

    public function freelancerProfile(): BelongsTo
    {
        return $this->belongsTo(FreelancerProfile::class, 'freelancer_profile_id');
    }
}
