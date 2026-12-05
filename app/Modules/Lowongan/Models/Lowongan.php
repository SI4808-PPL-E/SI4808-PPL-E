<?php

declare(strict_types=1);

namespace App\Modules\Lowongan\Models;

use App\Modules\Lamaran\Models\Lamaran;
use App\Modules\Lowongan\Enums\ModeLowongan;
use App\Modules\Lowongan\Enums\StatusLowongan;
use App\Modules\Profil\Models\KlienProfile;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\DB;

class Lowongan extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'lowongan';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'klien_profile_id',
        'kategori_id',
        'mode',
        'judul',
        'deskripsi',
        'anggaran_min',
        'anggaran_maks',
        'tenggat',
        'status',
        'waktu_terbit',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'mode' => ModeLowongan::class,
            'status' => StatusLowongan::class,
            'anggaran_min' => 'decimal:2',
            'anggaran_maks' => 'decimal:2',
            'tenggat' => 'date',
            'waktu_terbit' => 'datetime',
        ];
    }

    /**
     * Relasi ke profil Klien pemilik lowongan.
     */
    public function klienProfile(): BelongsTo
    {
        return $this->belongsTo(KlienProfile::class, 'klien_profile_id');
    }

    /**
     * Relasi ke master data kategori keahlian.
     */
    public function kategori(): BelongsTo
    {
        return $this->belongsTo(KategoriKeahlian::class, 'kategori_id');
    }

    /**
     * Relasi ke daftar bookmark oleh freelancer.
     */
    public function bookmark(): HasMany
    {
        return $this->hasMany(LowonganTersimpan::class, 'lowongan_id');
    }

    /**
     * Relasi ke lamaran yang diajukan oleh freelancer (Modul 4).
     */
    public function lamaran(): HasMany
    {
        return $this->hasMany(Lamaran::class, 'lowongan_id');
    }

    /**
     * Memeriksa apakah lowongan sudah memiliki pelamar (Aturan 3a).
     */
    public function hasPelamar(): bool
    {
        return $this->lamaran()->exists();
    }

    /**
     * Memeriksa apakah lowongan sudah berlanjut menjadi proyek berjalan (Aturan 5b).
     */
    public function isMenjadiProyek(): bool
    {
        return DB::table('proyek')
            ->join('lamaran', 'proyek.lamaran_id', '=', 'lamaran.id')
            ->where('lamaran.lowongan_id', $this->id)
            ->exists();
    }

    /**
     * Scope untuk lowongan berstatus AKTIF (tampil ke publik).
     *
     * @param  Builder<static>  $query
     */
    public function scopeAktif(Builder $query): Builder
    {
        return $query->where('status', StatusLowongan::AKTIF);
    }

    /**
     * Scope untuk lowongan berstatus DRAF (hanya milik klien bersangkutan).
     *
     * @param  Builder<static>  $query
     */
    public function scopeDraf(Builder $query): Builder
    {
        return $query->where('status', StatusLowongan::DRAF);
    }

    /**
     * Scope untuk menyaring lowongan berdasarkan klien pemilik.
     *
     * @param  Builder<static>  $query
     */
    public function scopeMilikKlien(Builder $query, int $klienProfileId): Builder
    {
        return $query->where('klien_profile_id', $klienProfileId);
    }

    public function isAktif(): bool
    {
        return $this->status === StatusLowongan::AKTIF;
    }

    public function isDraf(): bool
    {
        return $this->status === StatusLowongan::DRAF;
    }

    public function isDitutup(): bool
    {
        return $this->status === StatusLowongan::DITUTUP;
    }

    public function isDibatalkan(): bool
    {
        return $this->status === StatusLowongan::DIBATALKAN;
    }
}
