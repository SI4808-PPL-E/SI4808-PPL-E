<?php

declare(strict_types=1);

namespace App\Modules\Pembayaran\Models;

use App\Modules\Profil\Models\FreelancerProfile;
use Database\Factories\DompetFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Dompet virtual Freelancer (PBI-M6-04). Saldo hanya diubah lewat DompetService
 * di dalam transaksi dengan lockForUpdate, selalu disertai baris mutasi_dompet.
 */
class Dompet extends Model
{
    /** @use HasFactory<DompetFactory> */
    use HasFactory;

    protected $table = 'dompet';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'freelancer_profile_id',
        'saldo',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'saldo' => 'decimal:2',
        ];
    }

    /**
     * Profil Freelancer pemilik dompet.
     *
     * @return BelongsTo<FreelancerProfile, $this>
     */
    public function freelancerProfile(): BelongsTo
    {
        return $this->belongsTo(FreelancerProfile::class, 'freelancer_profile_id');
    }

    /**
     * Riwayat mutasi dompet.
     *
     * @return HasMany<MutasiDompet, $this>
     */
    public function mutasi(): HasMany
    {
        return $this->hasMany(MutasiDompet::class, 'dompet_id');
    }

    /**
     * Factory model berada di database/factories, bukan di namespace modul.
     */
    protected static function newFactory(): DompetFactory
    {
        return DompetFactory::new();
    }
}
