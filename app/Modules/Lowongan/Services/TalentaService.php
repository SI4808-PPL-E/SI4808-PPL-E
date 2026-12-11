<?php

declare(strict_types=1);

namespace App\Modules\Lowongan\Services;

use App\Modules\Konfigurasi\Models\Keahlian;
use App\Modules\Lowongan\Models\TalentaTersimpan;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Profil\Models\TingkatPengalaman;
use App\Modules\Shared\Enums\StatusAkun;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;

class TalentaService
{
    /**
     * Nilai status_verifikasi yang dianggap terverifikasi (selaras dengan M2 & M4).
     *
     * @var list<string>
     */
    public const STATUS_VERIFIKASI_DITERIMA = ['Approved', 'Verified', 'Terverifikasi'];

    public function __construct(
        protected LogAktivitasService $logAktivitasService
    ) {}

    /**
     * Mengambil daftar tingkat pengalaman untuk filter penelusuran.
     *
     * @return Collection<int, array{id: int, nama: string}>
     */
    public function getTingkatPengalamanList(): Collection
    {
        if (! Schema::hasTable('tingkat_pengalaman')) {
            return collect();
        }

        return TingkatPengalaman::query()
            ->orderBy('rentang_bulan_min')
            ->get(['id', 'nama'])
            ->map(fn (TingkatPengalaman $t) => [
                'id' => $t->id,
                'nama' => $t->nama,
            ]);
    }

    /**
     * Mengambil daftar keahlian (skill tags) aktif dari PBI-M2-05 dengan fallback aman.
     *
     * @return Collection<int, array{id: int, nama: string}>
     */
    public function getKeahlianAktifList(): Collection
    {
        if (! Schema::hasTable('keahlian')) {
            return collect();
        }

        return Keahlian::query()
            ->where('aktif', true)
            ->orderBy('nama')
            ->get(['id', 'nama'])
            ->map(fn (Keahlian $k) => [
                'id' => $k->id,
                'nama' => $k->nama,
            ]);
    }

    /**
     * Menelusuri talenta Freelancer aktif & terverifikasi untuk Klien (PBI-M3-04).
     *
     * @param  array{
     *     q?: string,
     *     tingkat?: int|string,
     *     skill?: int|string,
     *     sort?: string
     * }  $filters
     */
    public function telusuriTalenta(KlienProfile $klien, array $filters = [], int $perPage = 12): array
    {
        $hasKeahlianTables = Schema::hasTable('keahlian') && Schema::hasTable('freelancer_keahlian');
        $hasUlasanTable = Schema::hasTable('ulasan');

        $eagerLoads = ['user', 'tingkatPengalaman'];
        if ($hasKeahlianTables) {
            $eagerLoads['keahlian'] = fn ($q) => $q->where('aktif', true)->orderBy('nama');
        }

        $query = FreelancerProfile::query()
            ->with($eagerLoads)
            ->join('users', 'freelancer_profiles.user_id', '=', 'users.id')
            ->where('users.status', StatusAkun::AKTIF->value)
            ->whereIn('freelancer_profiles.status_verifikasi', self::STATUS_VERIFIKASI_DITERIMA);

        if ($hasUlasanTable) {
            $ratingSubquery = DB::table('ulasan')
                ->whereNull('deleted_at')
                ->select('penerima_id')
                ->selectRaw('AVG(rating) as avg_rating')
                ->selectRaw('COUNT(*) as total_ulasan')
                ->groupBy('penerima_id');

            $query->leftJoinSub($ratingSubquery, 'rating_stats', 'users.id', '=', 'rating_stats.penerima_id')
                ->select(
                    'freelancer_profiles.*',
                    DB::raw('COALESCE(rating_stats.avg_rating, 0) as avg_rating'),
                    DB::raw('COALESCE(rating_stats.total_ulasan, 0) as total_ulasan')
                );
        } else {
            $query->select('freelancer_profiles.*');
        }

        // Pencarian kata kunci (nama Freelancer / ringkasan bio)
        if (! empty($filters['q'])) {
            $q = mb_strtolower(trim((string) $filters['q']));
            $query->where(function (Builder $builder) use ($q) {
                $builder->whereRaw('LOWER(users.name) LIKE ?', ["%{$q}%"])
                    ->orWhereRaw('LOWER(COALESCE(freelancer_profiles.bio, \'\')) LIKE ?', ["%{$q}%"]);
            });
        }

        // Filter tingkat pengalaman
        if (! empty($filters['tingkat'])) {
            $tingkat = $filters['tingkat'];
            if (is_numeric($tingkat)) {
                $query->where('freelancer_profiles.tingkat_id', (int) $tingkat);
            } else {
                $query->whereHas('tingkatPengalaman', function (Builder $tQuery) use ($tingkat) {
                    $tQuery->whereRaw('LOWER(nama) = ?', [mb_strtolower((string) $tingkat)]);
                });
            }
        }

        // Filter keahlian / skill tags (fallback aman jika tabel belum tersedia)
        if (! empty($filters['skill']) && $hasKeahlianTables) {
            $skill = $filters['skill'];
            $query->whereHas('keahlian', function (Builder $kQuery) use ($skill) {
                $kQuery->where('keahlian.aktif', true);
                if (is_numeric($skill)) {
                    $kQuery->where('keahlian.id', (int) $skill);
                } else {
                    $kQuery->whereRaw('LOWER(keahlian.nama) = ?', [mb_strtolower((string) $skill)]);
                }
            });
        }

        // Pengurutan
        $sort = $filters['sort'] ?? 'terbaru';
        if ($sort === 'rating_tertinggi' && $hasUlasanTable) {
            $query->orderByRaw('COALESCE(rating_stats.avg_rating, 0) DESC, COALESCE(rating_stats.total_ulasan, 0) DESC')
                ->orderByDesc('freelancer_profiles.created_at');
        } elseif ($sort === 'pengalaman_terbanyak') {
            $query->orderByDesc('freelancer_profiles.total_bulan_pengalaman')
                ->orderByDesc('freelancer_profiles.created_at');
        } else {
            $query->orderByDesc('freelancer_profiles.created_at');
        }

        $paginator = $query->paginate($perPage)->withQueryString();
        $profileIds = $paginator->getCollection()->pluck('id')->all();

        // Batch ambil daftar shortlist milik Klien untuk mencegah N+1
        $shortlistMap = [];
        if (! empty($profileIds)) {
            $shortlistMap = TalentaTersimpan::query()
                ->where('klien_profile_id', $klien->id)
                ->whereIn('freelancer_profile_id', $profileIds)
                ->pluck('id', 'freelancer_profile_id')
                ->toArray();
        }

        $hasInviteRoute = Route::has('lamaran.undangan.buat');

        $items = $paginator->getCollection()->map(function (FreelancerProfile $profile) use ($shortlistMap, $hasKeahlianTables, $hasUlasanTable, $hasInviteRoute) {
            $user = $profile->user;
            $jumlahUlasan = $hasUlasanTable ? (int) ($profile->getAttribute('total_ulasan') ?? 0) : 0;
            $rataRata = ($hasUlasanTable && $jumlahUlasan > 0)
                ? round((float) $profile->getAttribute('avg_rating'), 1)
                : 0.0;

            return [
                'id' => $profile->id,
                'user_id' => $profile->user_id,
                'nama' => $user?->name ?? 'Talenta',
                'foto_url' => $profile->foto_path ? route('freelancer-profile.public-photo', $profile->id) : null,
                'bio' => $profile->bio ?? '',
                'status_verifikasi' => $profile->status_verifikasi,
                'total_bulan_pengalaman' => (int) $profile->total_bulan_pengalaman,
                'tingkat_pengalaman' => $profile->tingkatPengalaman ? [
                    'id' => $profile->tingkatPengalaman->id,
                    'nama' => $profile->tingkatPengalaman->nama,
                ] : null,
                'keahlian' => $hasKeahlianTables
                    ? $profile->keahlian->map(fn ($k) => ['id' => $k->id, 'nama' => $k->nama])->values()->all()
                    : [],
                'rata_rata_rating' => $rataRata,
                'jumlah_ulasan' => $jumlahUlasan,
                'is_shortlisted' => isset($shortlistMap[$profile->id]),
                'shortlist_id' => $shortlistMap[$profile->id] ?? null,
                'profil_url' => route('freelancer-profile.show', $profile->user_id),
                'undang_url' => $hasInviteRoute ? route('lamaran.undangan.buat', $profile->user_id) : null,
            ];
        });

        return [
            'data' => $items->values()->all(),
            'current_page' => $paginator->currentPage(),
            'last_page' => $paginator->lastPage(),
            'per_page' => $paginator->perPage(),
            'total' => $paginator->total(),
            'links' => $paginator->linkCollection()->toArray(),
        ];
    }

    /**
     * Mengambil daftar talenta tersimpan (shortlist) milik Klien (PBI-M3-04).
     *
     * @param  array{q?: string}  $filters
     */
    public function getShortlistKlien(KlienProfile $klien, array $filters = []): array
    {
        $hasKeahlianTables = Schema::hasTable('keahlian') && Schema::hasTable('freelancer_keahlian');
        $hasUlasanTable = Schema::hasTable('ulasan');

        $profileRelations = ['freelancerProfile.user', 'freelancerProfile.tingkatPengalaman'];
        if ($hasKeahlianTables) {
            $profileRelations['freelancerProfile.keahlian'] = fn ($q) => $q->where('aktif', true)->orderBy('nama');
        }

        $items = TalentaTersimpan::with($profileRelations)
            ->where('klien_profile_id', $klien->id)
            ->latest('created_at')
            ->get();

        // Batch query agregat rating agar bebas N+1
        $ratingMap = [];
        if ($hasUlasanTable && $items->isNotEmpty()) {
            $userIds = $items
                ->map(fn (TalentaTersimpan $item) => $item->freelancerProfile?->user_id)
                ->filter()
                ->unique()
                ->values()
                ->all();

            if (! empty($userIds)) {
                $ratingRows = DB::table('ulasan')
                    ->whereNull('deleted_at')
                    ->whereIn('penerima_id', $userIds)
                    ->groupBy('penerima_id')
                    ->select('penerima_id')
                    ->selectRaw('AVG(rating) as avg_rating')
                    ->selectRaw('COUNT(*) as total_ulasan')
                    ->get();

                foreach ($ratingRows as $row) {
                    $ratingMap[$row->penerima_id] = [
                        'rata_rata' => round((float) $row->avg_rating, 1),
                        'jumlah' => (int) $row->total_ulasan,
                    ];
                }
            }
        }

        $hasInviteRoute = Route::has('lamaran.undangan.buat');

        $transformed = $items->map(function (TalentaTersimpan $item) use ($ratingMap, $hasKeahlianTables, $hasInviteRoute) {
            $profile = $item->freelancerProfile;
            $user = $profile?->user;
            $isAkunAktif = $user !== null && $user->status === StatusAkun::AKTIF;
            $isTerverifikasi = $profile !== null && in_array($profile->status_verifikasi, self::STATUS_VERIFIKASI_DITERIMA, true);

            $ratingInfo = ($profile && isset($ratingMap[$profile->user_id]))
                ? $ratingMap[$profile->user_id]
                : ['rata_rata' => 0.0, 'jumlah' => 0];

            return [
                'id' => $item->id,
                'freelancer_profile_id' => $item->freelancer_profile_id,
                'catatan' => $item->catatan ?? '',
                'disimpan_pada' => $item->created_at?->diffForHumans() ?? 'Baru saja',
                'is_akun_aktif' => $isAkunAktif,
                'status_akun' => $user?->status?->value ?? 'Nonaktif',
                'talenta' => $profile ? [
                    'id' => $profile->id,
                    'user_id' => $profile->user_id,
                    'nama' => $user?->name ?? 'Talenta',
                    'foto_url' => $profile->foto_path ? route('freelancer-profile.public-photo', $profile->id) : null,
                    'bio' => $profile->bio ?? '',
                    'status_verifikasi' => $profile->status_verifikasi,
                    'is_terverifikasi' => $isTerverifikasi,
                    'total_bulan_pengalaman' => (int) $profile->total_bulan_pengalaman,
                    'tingkat_pengalaman' => $profile->tingkatPengalaman ? [
                        'id' => $profile->tingkatPengalaman->id,
                        'nama' => $profile->tingkatPengalaman->nama,
                    ] : null,
                    'keahlian' => $hasKeahlianTables
                        ? $profile->keahlian->map(fn ($k) => ['id' => $k->id, 'nama' => $k->nama])->values()->all()
                        : [],
                    'rata_rata_rating' => $ratingInfo['rata_rata'],
                    'jumlah_ulasan' => $ratingInfo['jumlah'],
                    'profil_url' => route('freelancer-profile.show', $profile->user_id),
                    'undang_url' => ($hasInviteRoute && $isAkunAktif && $isTerverifikasi)
                        ? route('lamaran.undangan.buat', $profile->user_id)
                        : null,
                ] : null,
            ];
        });

        if (! empty($filters['q'])) {
            $q = mb_strtolower(trim((string) $filters['q']));
            $transformed = $transformed->filter(function (array $item) use ($q) {
                $nama = mb_strtolower((string) ($item['talenta']['nama'] ?? ''));
                $bio = mb_strtolower((string) ($item['talenta']['bio'] ?? ''));
                $catatan = mb_strtolower((string) ($item['catatan'] ?? ''));

                return str_contains($nama, $q) || str_contains($bio, $q) || str_contains($catatan, $q);
            });
        }

        return $transformed->values()->all();
    }

    /**
     * Menyimpan atau menghapus (toggle) talenta dari shortlist secara aman.
     */
    public function toggleShortlist(KlienProfile $klien, FreelancerProfile $freelancer, ?string $catatan = null): array
    {
        return DB::transaction(function () use ($klien, $freelancer, $catatan) {
            $existing = TalentaTersimpan::query()
                ->where('klien_profile_id', $klien->id)
                ->where('freelancer_profile_id', $freelancer->id)
                ->first();

            if ($existing) {
                $dataLama = $existing->toArray();
                $existing->delete();

                $this->logAktivitasService->catat(
                    $klien->user_id,
                    'menghapus_talenta_shortlist',
                    $freelancer,
                    $dataLama,
                    null
                );

                return [
                    'status' => 'removed',
                    'is_shortlisted' => false,
                    'message' => 'Talenta berhasil dihapus dari daftar shortlist.',
                ];
            }

            $shortlist = TalentaTersimpan::firstOrCreate(
                [
                    'klien_profile_id' => $klien->id,
                    'freelancer_profile_id' => $freelancer->id,
                ],
                [
                    'catatan' => $catatan,
                ]
            );

            $this->logAktivitasService->catat(
                $klien->user_id,
                'menyimpan_talenta_shortlist',
                $shortlist,
                null,
                $shortlist->toArray()
            );

            return [
                'status' => 'added',
                'is_shortlisted' => true,
                'shortlist_id' => $shortlist->id,
                'message' => 'Talenta berhasil disimpan ke daftar shortlist.',
            ];
        });
    }

    /**
     * Menyimpan talenta ke shortlist secara idempoten (tanpa error duplikat).
     */
    public function simpanShortlistIdempoten(KlienProfile $klien, FreelancerProfile $freelancer, ?string $catatan = null): array
    {
        return DB::transaction(function () use ($klien, $freelancer, $catatan) {
            $shortlist = TalentaTersimpan::firstOrCreate(
                [
                    'klien_profile_id' => $klien->id,
                    'freelancer_profile_id' => $freelancer->id,
                ],
                [
                    'catatan' => $catatan,
                ]
            );

            if ($shortlist->wasRecentlyCreated) {
                $this->logAktivitasService->catat(
                    $klien->user_id,
                    'menyimpan_talenta_shortlist',
                    $shortlist,
                    null,
                    $shortlist->toArray()
                );

                return [
                    'status' => 'added',
                    'shortlist' => $shortlist,
                    'message' => 'Talenta berhasil disimpan ke daftar shortlist.',
                ];
            }

            return [
                'status' => 'already_exists',
                'shortlist' => $shortlist,
                'message' => 'Talenta sudah ada di daftar shortlist Anda.',
            ];
        });
    }

    /**
     * Memperbarui catatan pribadi pada item shortlist milik Klien.
     */
    public function updateCatatan(KlienProfile $klien, TalentaTersimpan $shortlist, ?string $catatan): TalentaTersimpan
    {
        if ($shortlist->klien_profile_id !== $klien->id) {
            abort(403, 'Akses ditolak: Anda tidak memiliki wewenang atas shortlist ini.');
        }

        $dataLama = $shortlist->toArray();
        $shortlist->update(['catatan' => $catatan]);

        $this->logAktivitasService->catat(
            $klien->user_id,
            'mengubah_catatan_shortlist',
            $shortlist,
            $dataLama,
            $shortlist->fresh()->toArray()
        );

        return $shortlist;
    }

    /**
     * Menghapus talenta dari daftar shortlist milik Klien.
     */
    public function hapusShortlist(KlienProfile $klien, TalentaTersimpan $shortlist): void
    {
        if ($shortlist->klien_profile_id !== $klien->id) {
            abort(403, 'Akses ditolak: Anda tidak memiliki wewenang atas shortlist ini.');
        }

        $dataLama = $shortlist->toArray();
        $shortlistId = $shortlist->id;
        $shortlist->delete();

        // Gunakan instance dengan ID lama agar tipe dan ID tetap tercatat di audit log
        $entitasLog = new TalentaTersimpan;
        $entitasLog->id = $shortlistId;

        $this->logAktivitasService->catat(
            $klien->user_id,
            'menghapus_talenta_shortlist',
            $entitasLog,
            $dataLama,
            null
        );
    }
}
