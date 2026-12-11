<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Models;

use App\Modules\Lamaran\Enums\StatusLamaran;
use App\Modules\Lowongan\Models\Lowongan;
use App\Modules\Profil\Models\FreelancerProfile;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Lamaran extends Model
{
    protected $table = 'lamaran';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'lowongan_id',
        'freelancer_profile_id',
        'proposal',
        'penawaran_harga',
        'estimasi_hari',
        'status',
        'waktu_tinjau',
        'waktu_diterima',
        'waktu_konfirmasi',
        'waktu_penarikan',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'penawaran_harga' => 'decimal:2',
            'estimasi_hari' => 'integer',
            'status' => StatusLamaran::class,
            'waktu_tinjau' => 'datetime',
            'waktu_diterima' => 'datetime',
            'waktu_konfirmasi' => 'datetime',
            'waktu_penarikan' => 'datetime',
        ];
    }

    public function freelancerProfile(): BelongsTo
    {
        return $this->belongsTo(FreelancerProfile::class, 'freelancer_profile_id');
    }

    public function lowongan(): BelongsTo
    {
        return $this->belongsTo(Lowongan::class, 'lowongan_id');
    }
}
