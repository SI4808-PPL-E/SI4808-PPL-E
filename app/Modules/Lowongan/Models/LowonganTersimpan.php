<?php

declare(strict_types=1);

namespace App\Modules\Lowongan\Models;

use App\Modules\Profil\Models\FreelancerProfile;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LowonganTersimpan extends Model
{
    use HasFactory;

    protected $table = 'lowongan_tersimpan';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'freelancer_profile_id',
        'lowongan_id',
        'catatan',
    ];

    /**
     * Relasi ke profil freelancer yang menyimpan bookmark.
     */
    public function freelancerProfile(): BelongsTo
    {
        return $this->belongsTo(FreelancerProfile::class, 'freelancer_profile_id');
    }

    /**
     * Relasi ke lowongan kerja yang disimpan.
     */
    public function lowongan(): BelongsTo
    {
        return $this->belongsTo(Lowongan::class, 'lowongan_id');
    }
}
