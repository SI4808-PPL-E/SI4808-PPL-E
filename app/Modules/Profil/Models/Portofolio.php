<?php

declare(strict_types=1);

namespace App\Modules\Profil\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Portofolio extends Model
{
    use HasFactory;

    protected $table = 'portofolio';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'freelancer_profile_id',
        'judul',
        'deskripsi',
        'file_path',
        'tautan',
    ];

    public function freelancerProfile(): BelongsTo
    {
        return $this->belongsTo(FreelancerProfile::class, 'freelancer_profile_id');
    }
}
