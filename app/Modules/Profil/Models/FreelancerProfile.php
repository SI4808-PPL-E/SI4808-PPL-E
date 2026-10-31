<?php

declare(strict_types=1);

namespace App\Modules\Profil\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FreelancerProfile extends Model
{
    use HasFactory;

    protected $table = 'freelancer_profiles';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'bio',
        'foto_path',
        'jalur_verifikasi',
        'status_verifikasi',
        'total_bulan_pengalaman',
        'tingkat_id',
        'reviewed_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'total_bulan_pengalaman' => 'integer',
            'reviewed_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function tingkatPengalaman(): BelongsTo
    {
        return $this->belongsTo(TingkatPengalaman::class, 'tingkat_id');
    }

    public function riwayatPendidikan(): HasMany
    {
        return $this->hasMany(RiwayatPendidikan::class, 'freelancer_profile_id');
    }

    public function pengalamanKerja(): HasMany
    {
        return $this->hasMany(PengalamanKerja::class, 'freelancer_profile_id');
    }

    public function portofolio(): HasMany
    {
        return $this->hasMany(Portofolio::class, 'freelancer_profile_id');
    }

    /**
     * Accessor alias for cross-module compatibility (tingkat_pengalaman_id).
     */
    public function getTingkatPengalamanIdAttribute(): ?int
    {
        return $this->tingkat_id;
    }
}
