<?php

declare(strict_types=1);

namespace App\Modules\Kendala\Models;

use App\Models\User;
use App\Modules\Kendala\Enums\KategoriKendala;
use App\Modules\Kendala\Enums\KeputusanKendala;
use App\Modules\Kendala\Enums\StatusLaporanKendala;
use App\Modules\Proyek\Models\Proyek;
use Database\Factories\LaporanKendalaFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Laporan kendala proyek (PBI-M6-05, UC-31/UC-32).
 * Status, keputusan, dan tanggapan hanya diubah lewat LaporanKendalaService.
 */
class LaporanKendala extends Model
{
    /** @use HasFactory<LaporanKendalaFactory> */
    use HasFactory;

    protected $table = 'laporan_kendala';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'proyek_id',
        'pelapor_id',
        'kategori',
        'deskripsi',
        'tanggapan_admin',
        'keputusan',
        'status',
        'bagi_porsi_freelancer',
        'bagi_biaya_freelancer',
        'bagi_biaya_klien',
        'bagi_porsi_klien',
        'bagi_milestone',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'kategori' => KategoriKendala::class,
            'keputusan' => KeputusanKendala::class,
            'status' => StatusLaporanKendala::class,
            'bagi_porsi_freelancer' => 'decimal:2',
            'bagi_biaya_freelancer' => 'decimal:2',
            'bagi_biaya_klien' => 'decimal:2',
            'bagi_porsi_klien' => 'decimal:2',
            'bagi_milestone' => 'array',
        ];
    }

    /**
     * Proyek yang dilaporkan.
     *
     * @return BelongsTo<Proyek, $this>
     */
    public function proyek(): BelongsTo
    {
        return $this->belongsTo(Proyek::class, 'proyek_id');
    }

    /**
     * Pengguna (Klien) yang membuat laporan.
     *
     * @return BelongsTo<User, $this>
     */
    public function pelapor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'pelapor_id');
    }

    /**
     * Laporan masih menunggu keputusan Admin (Dilaporkan atau Diproses).
     */
    public function isAktif(): bool
    {
        return in_array($this->status, StatusLaporanKendala::aktif(), true);
    }

    /**
     * Factory model berada di database/factories, bukan di namespace modul.
     */
    protected static function newFactory(): LaporanKendalaFactory
    {
        return LaporanKendalaFactory::new();
    }
}
