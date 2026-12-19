<?php

declare(strict_types=1);

namespace App\Modules\Profil\Models;

use App\Models\User;
use App\Modules\Konfigurasi\Models\Keahlian;
use App\Modules\Lowongan\Models\TalentaTersimpan;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FreelancerProfile extends Model
{
    use HasFactory;

    public const STATUS_VERIFIKASI_DITERIMA = ['Approved', 'Verified', 'Terverifikasi'];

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

    public function isTerverifikasi(): bool
    {
        return in_array($this->status_verifikasi, self::STATUS_VERIFIKASI_DITERIMA, true);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function tingkatPengalaman(): BelongsTo
    {
        return $this->belongsTo(TingkatPengalaman::class, 'tingkat_id');
    }

    public function keahlian(): BelongsToMany
    {
        return $this->belongsToMany(
            Keahlian::class,
            'freelancer_keahlian',
            'freelancer_profile_id',
            'keahlian_id'
        )->withTimestamps();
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
     * Relasi ke daftar shortlist klien yang menyimpan profil ini.
     */
    public function talentaTersimpan(): HasMany
    {
        return $this->hasMany(TalentaTersimpan::class, 'freelancer_profile_id');
    }

    /**
     * Accessor alias for cross-module compatibility (tingkat_pengalaman_id).
     */
    public function getTingkatPengalamanIdAttribute(): ?int
    {
        return $this->tingkat_id;
    }
}
