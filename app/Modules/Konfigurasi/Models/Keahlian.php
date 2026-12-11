<?php

declare(strict_types=1);

namespace App\Modules\Konfigurasi\Models;

use App\Modules\Profil\Models\FreelancerProfile;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Keahlian extends Model
{
    protected $table = 'keahlian';

    protected $fillable = [
        'nama',
        'aktif',
    ];

    protected function casts(): array
    {
        return [
            'aktif' => 'boolean',
        ];
    }

    public function freelancerProfiles(): BelongsToMany
    {
        return $this->belongsToMany(
            FreelancerProfile::class,
            'freelancer_keahlian',
            'keahlian_id',
            'freelancer_profile_id'
        )->withTimestamps();
    }
}
