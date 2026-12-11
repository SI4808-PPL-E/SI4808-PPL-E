<?php

declare(strict_types=1);

namespace App\Modules\Profil\Models;

use App\Models\User;
use App\Modules\Lowongan\Models\TalentaTersimpan;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class KlienProfile extends Model
{
    use HasFactory;

    protected $table = 'klien_profiles';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'nama_organisasi',
        'jenis',
        'alamat',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Relasi ke daftar talenta shortlist milik klien.
     */
    public function talentaTersimpan(): HasMany
    {
        return $this->hasMany(TalentaTersimpan::class, 'klien_profile_id');
    }

    /**
     * Accessor alias for cross-module compatibility (jenis_organisasi).
     */
    public function getJenisOrganisasiAttribute(): ?string
    {
        return $this->jenis;
    }
}
