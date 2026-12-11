<?php

declare(strict_types=1);

namespace App\Modules\Lowongan\Models;

use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TalentaTersimpan extends Model
{
    use HasFactory;

    protected $table = 'talenta_tersimpan';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'klien_profile_id',
        'freelancer_profile_id',
        'catatan',
    ];

    /**
     * Relasi ke profil Klien yang menyimpan shortlist.
     */
    public function klienProfile(): BelongsTo
    {
        return $this->belongsTo(KlienProfile::class, 'klien_profile_id');
    }

    /**
     * Relasi ke profil Freelancer yang disimpan.
     */
    public function freelancerProfile(): BelongsTo
    {
        return $this->belongsTo(FreelancerProfile::class, 'freelancer_profile_id');
    }
}
