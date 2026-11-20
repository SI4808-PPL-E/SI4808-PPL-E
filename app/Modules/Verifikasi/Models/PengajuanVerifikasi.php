<?php

declare(strict_types=1);

namespace App\Modules\Verifikasi\Models;

use App\Models\User;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Verifikasi\Enums\JalurVerifikasi;
use App\Modules\Verifikasi\Enums\StatusPengajuan;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PengajuanVerifikasi extends Model
{
    protected $table = 'pengajuan_verifikasi';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'freelancer_profile_id',
        'jalur',
        'status',
        'alasan_penolakan',
        'reviewed_by',
        'waktu_tinjau',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'jalur' => JalurVerifikasi::class,
            'status' => StatusPengajuan::class,
            'waktu_tinjau' => 'datetime',
        ];
    }

    public function freelancerProfile(): BelongsTo
    {
        return $this->belongsTo(FreelancerProfile::class, 'freelancer_profile_id');
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function dokumen(): HasMany
    {
        return $this->hasMany(DokumenVerifikasi::class, 'pengajuan_verifikasi_id');
    }
}
