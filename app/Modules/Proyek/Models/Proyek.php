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
use Illuminate\Database\Eloquent\Relations\HasOne;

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

    /** @return BelongsTo<KlienProfile, $this> */
    public function klienProfile(): BelongsTo
    {
        return $this->belongsTo(KlienProfile::class, 'klien_profile_id');
    }

    /** @return BelongsTo<FreelancerProfile, $this> */
    public function freelancerProfile(): BelongsTo
    {
        return $this->belongsTo(FreelancerProfile::class, 'freelancer_profile_id');
    }

    /** @return HasMany<Milestone, $this> */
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
     *
     * @return HasMany<DiskusiProyek, $this>
     */
    public function pesans(): HasMany
    {
        return $this->hasMany(DiskusiProyek::class, 'proyek_id');
    }

    /** @return HasOne<RencanaKerja, $this> */
    public function rencanaKerja(): HasOne
    {
        return $this->hasOne(RencanaKerja::class, 'proyek_id');
    }

    public function isBerjalan(): bool
    {
        return $this->status === StatusProyek::BERJALAN;
    }

    public function totalBobotNominal(): string
    {
        $milestones = $this->relationLoaded('milestones')
            ? $this->milestones
            : $this->milestones()->select('bobot_nominal')->cursor();

        return $milestones->reduce(
            fn (string $total, Milestone $milestone): string => bcadd($total, $milestone->bobot_nominal, 2),
            '0.00',
        );
    }
}
