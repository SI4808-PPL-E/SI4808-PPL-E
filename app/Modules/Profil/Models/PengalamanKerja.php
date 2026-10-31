<?php

declare(strict_types=1);

namespace App\Modules\Profil\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PengalamanKerja extends Model
{
    use HasFactory;

    protected $table = 'pengalaman_kerja';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'freelancer_profile_id',
        'posisi',
        'instansi',
        'tanggal_mulai',
        'tanggal_selesai',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'tanggal_mulai' => 'date',
            'tanggal_selesai' => 'date',
        ];
    }

    public function freelancerProfile(): BelongsTo
    {
        return $this->belongsTo(FreelancerProfile::class, 'freelancer_profile_id');
    }
}
