<?php

declare(strict_types=1);

namespace App\Modules\Profil\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TingkatPengalaman extends Model
{
    use HasFactory;

    protected $table = 'tingkat_pengalaman';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'nama',
        'rentang_bulan_min',
        'rentang_bulan_max',
        'kuota_lamaran_harian',
        'kuota_berikutnya',
        'berlaku_mulai',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'rentang_bulan_min' => 'integer',
            'rentang_bulan_max' => 'integer',
            'kuota_lamaran_harian' => 'integer',
            'kuota_berikutnya' => 'integer',
            'berlaku_mulai' => 'immutable_datetime',
        ];
    }

    public function freelancerProfiles(): HasMany
    {
        return $this->hasMany(FreelancerProfile::class, 'tingkat_id');
    }
}
