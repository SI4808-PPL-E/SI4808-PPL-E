<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Models;

use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Proyek extends Model
{
    use HasFactory;

    protected $table = 'proyek';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'lamaran_id',
        'klien_profile_id',
        'freelancer_profile_id',
        'status',
        'tgl_mulai',
        'tgl_selesai',
        'dibatalkan_at',
        'alasan_batal',
        'harga_disepakati',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => StatusProyek::class,
            'tgl_mulai' => 'datetime',
            'tgl_selesai' => 'datetime',
            'dibatalkan_at' => 'datetime',
            'harga_disepakati' => 'decimal:2',
        ];
    }

    public function klienProfile(): BelongsTo
    {
        return $this->belongsTo(KlienProfile::class, 'klien_profile_id');
    }

    public function freelancerProfile(): BelongsTo
    {
        return $this->belongsTo(FreelancerProfile::class, 'freelancer_profile_id');
    }

    public function milestones(): HasMany
    {
        return $this->hasMany(Milestone::class, 'proyek_id');
    }

    /**
     * Pesan diskusi proyek (PBI-M5-03).
     *
     * Nama relasi "pesans" mengikuti aturan scoped route binding Laravel
     * (Str::plural(Str::camel('{pesan}'))) agar rute
     * `proyek/{proyek}/diskusi/{pesan}` dengan `->scopeBindings()` dapat
     * mengikat pesan hanya milik proyek di URL (mengikuti pola kode M5-01).
     */
    public function pesans(): HasMany
    {
        return $this->hasMany(DiskusiProyek::class, 'proyek_id');
    }

    public function isBerjalan(): bool
    {
        return $this->status === StatusProyek::BERJALAN;
    }

    public function totalBobotNominal(): string
    {
        if ($this->relationLoaded('milestones')) {
            $total = $this->milestones->sum(fn (Milestone $m) => (float) $m->bobot_nominal);
        } else {
            $total = (float) $this->milestones()->sum('bobot_nominal');
        }

        return number_format($total, 2, '.', '');
    }
}
