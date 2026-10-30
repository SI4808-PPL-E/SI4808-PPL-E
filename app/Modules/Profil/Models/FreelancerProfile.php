<?php

declare(strict_types=1);

namespace App\Modules\Profil\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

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
}
