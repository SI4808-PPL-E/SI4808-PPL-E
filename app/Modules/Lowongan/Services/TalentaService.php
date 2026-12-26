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
use Illuminate\Database\Query\Builder as QueryBuilder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;

class TalentaService
{
    private const FILTER_KEY_QUERY = 'q';

    private const FILTER_KEY_TINGKAT = 'tingkat';

    private const FILTER_KEY_SKILL = 'skill';

    private const FILTER_KEY_SORT = 'sort';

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
        $hasKeahlianTables = $this->hasKeahlianTables();
        $hasUlasanTable = $this->hasUlasanTable();

        $query = $this->buildTelusuriQuery($filters, $hasKeahlianTables, $hasUlasanTable);
        $paginator = $query->paginate($perPage)->withQueryString();
        $profileIds = $paginator->getCollection()->pluck('id')->all();
        $shortlistMap = $this->fetchShortlistMap($klien->id, $profileIds);
        $hasInviteRoute = $this->hasInviteRoute();

        $items = $paginator->getCollection()->map(
            fn (FreelancerProfile $profile) => $this->formatTalentaItem(
                $profile,
                $hasKeahlianTables,
                [
                    'extract_rating' => $hasUlasanTable,
                    'is_shortlisted' => isset($shortlistMap[$profile->id]),
                    'shortlist_id' => $shortlistMap[$profile->id] ?? null,
                    'undang_url' => $hasInviteRoute ? route('lamaran.undangan.buat', $profile->user_id) : null,
                ]
            )
        );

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
        $hasKeahlianTables = $this->hasKeahlianTables();
        $hasUlasanTable = $this->hasUlasanTable();

        $items = TalentaTersimpan::with($this->buildShortlistRelations($hasKeahlianTables))
            ->where('klien_profile_id', $klien->id)
            ->latest('created_at')
            ->get();

        $ratingMap = $hasUlasanTable ? $this->fetchRatingMapForShortlist($items) : [];
        $hasInviteRoute = $this->hasInviteRoute();

        $transformed = $items->map(function (TalentaTersimpan $item) use ($ratingMap, $hasKeahlianTables, $hasInviteRoute) {
            $profile = $item->freelancerProfile;
            $user = $profile?->user;
            $isAkunAktif = $user !== null && $user->status === StatusAkun::AKTIF;
            $isTerverifikasi = $profile?->isTerverifikasi() ?? false;

            $ratingInfo = ($profile && isset($ratingMap[$profile->user_id]))
                ? $ratingMap[$profile->user_id]
                : ['rata_rata' => 0.0, 'jumlah' => 0];

            $undangUrl = ($hasInviteRoute && $isAkunAktif && $isTerverifikasi && $profile)
                ? route('lamaran.undangan.buat', $profile->user_id)
                : null;

            return [
                'id' => $item->id,
                'freelancer_profile_id' => $item->freelancer_profile_id,
                'catatan' => $item->catatan ?? '',
                'disimpan_pada' => $item->created_at?->locale('id')->diffForHumans() ?? 'Baru saja',
                'is_akun_aktif' => $isAkunAktif,
                'status_akun' => $user?->status?->value ?? 'Nonaktif',
                'talenta' => $profile ? $this->formatTalentaItem(
                    $profile,
                    $hasKeahlianTables,
                    [
                        'is_terverifikasi' => $isTerverifikasi,
                        'rata_rata_rating' => $ratingInfo['rata_rata'],
                        'jumlah_ulasan' => $ratingInfo['jumlah'],
                        'undang_url' => $undangUrl,
                    ]
                ) : null,
            ];
        });

        $keyword = $this->normalizeSearchKeyword($filters);
        if ($keyword !== null) {
            $transformed = $transformed->filter(
                fn (array $item) => $this->matchesShortlistKeyword($item, $keyword)
            );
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

            $shortlist = $this->findOrCreateShortlist($klien->id, $freelancer->id, $catatan);
            $this->catatLogPenyimpananShortlist($klien->user_id, $shortlist);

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
            $shortlist = $this->findOrCreateShortlist($klien->id, $freelancer->id, $catatan);

            if ($shortlist->wasRecentlyCreated) {
                $this->catatLogPenyimpananShortlist($klien->user_id, $shortlist);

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
        $this->assertKepemilikanShortlist($klien, $shortlist);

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
        $this->assertKepemilikanShortlist($klien, $shortlist);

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

    private function hasKeahlianTables(): bool
    {
        return Schema::hasTable('keahlian') && Schema::hasTable('freelancer_keahlian');
    }

    private function hasUlasanTable(): bool
    {
        return Schema::hasTable('ulasan');
    }

    private function hasInviteRoute(): bool
    {
        return Route::has('lamaran.undangan.buat');
    }

    private function buildKeahlianEagerLoad(): \Closure
    {
        return fn ($q) => $q->where('aktif', true)->orderBy('nama');
    }

    /**
     * Menyusun query dasar penelusuran talenta aktif & terverifikasi beserta agregasi rating tanpa N+1.
     */
    private function buildTelusuriQuery(array $filters, bool $hasKeahlianTables, bool $hasUlasanTable): Builder
    {
        $eagerLoads = ['user', 'tingkatPengalaman'];
        if ($hasKeahlianTables) {
            $eagerLoads['keahlian'] = $this->buildKeahlianEagerLoad();
        }

        $query = FreelancerProfile::query()
            ->with($eagerLoads)
            ->join('users', 'freelancer_profiles.user_id', '=', 'users.id')
            ->where('users.status', StatusAkun::AKTIF->value)
            ->whereIn('freelancer_profiles.status_verifikasi', FreelancerProfile::STATUS_VERIFIKASI_DITERIMA);

        if ($hasUlasanTable) {
            $query->leftJoinSub($this->buildRatingAggregateQuery(), 'rating_stats', 'users.id', '=', 'rating_stats.penerima_id')
                ->select(
                    'freelancer_profiles.*',
                    DB::raw('COALESCE(rating_stats.avg_rating, 0) as avg_rating'),
                    DB::raw('COALESCE(rating_stats.total_ulasan, 0) as total_ulasan')
                );
        } else {
            $query->select('freelancer_profiles.*');
        }

        $this->applyTelusuriFilters($query, $filters, $hasKeahlianTables);
        $this->applyTelusuriSorting($query, (string) ($filters[self::FILTER_KEY_SORT] ?? 'terbaru'), $hasUlasanTable);

        return $query;
    }

    /**
     * Subquery agregasi rata-rata rating dan jumlah ulasan per penerima untuk mencegah query berulang.
     */
    private function buildRatingAggregateQuery(): QueryBuilder
    {
        return DB::table('ulasan')
            ->whereNull('deleted_at')
            ->select('penerima_id')
            ->selectRaw('AVG(rating) as avg_rating')
            ->selectRaw('COUNT(*) as total_ulasan')
            ->groupBy('penerima_id');
    }

    /**
     * Menerapkan filter kata kunci (nama/bio), tingkat pengalaman, dan keahlian/skill tags.
     */
    private function applyTelusuriFilters(Builder $query, array $filters, bool $hasKeahlianTables): void
    {
        $keyword = $this->normalizeSearchKeyword($filters);
        if ($keyword !== null) {
            $query->where(function (Builder $builder) use ($keyword) {
                $builder->whereRaw('LOWER(users.name) LIKE ?', ["%{$keyword}%"])
                    ->orWhereRaw('LOWER(COALESCE(freelancer_profiles.bio, \'\')) LIKE ?', ["%{$keyword}%"]);
            });
        }

        if (! empty($filters[self::FILTER_KEY_TINGKAT])) {
            $tingkat = $filters[self::FILTER_KEY_TINGKAT];
            if (is_numeric($tingkat)) {
                $query->where('freelancer_profiles.tingkat_id', (int) $tingkat);
            } else {
                $query->whereHas('tingkatPengalaman', function (Builder $tQuery) use ($tingkat) {
                    $tQuery->whereRaw('LOWER(nama) = ?', [mb_strtolower((string) $tingkat)]);
                });
            }
        }

        if (! empty($filters[self::FILTER_KEY_SKILL]) && $hasKeahlianTables) {
            $skill = $filters[self::FILTER_KEY_SKILL];
            $query->whereHas('keahlian', function (Builder $kQuery) use ($skill) {
                $kQuery->where('keahlian.aktif', true);
                if (is_numeric($skill)) {
                    $kQuery->where('keahlian.id', (int) $skill);
                } else {
                    $kQuery->whereRaw('LOWER(keahlian.nama) = ?', [mb_strtolower((string) $skill)]);
                }
            });
        }
    }

    /**
     * Mengurutkan hasil penelusuran berdasarkan rating tertinggi, pengalaman terbanyak, atau terbaru.
     */
    private function applyTelusuriSorting(Builder $query, string $sort, bool $hasUlasanTable): void
    {
        if ($sort === 'rating_tertinggi' && $hasUlasanTable) {
            $query->orderByRaw('COALESCE(rating_stats.avg_rating, 0) DESC, COALESCE(rating_stats.total_ulasan, 0) DESC')
                ->orderByDesc('freelancer_profiles.created_at');
        } elseif ($sort === 'pengalaman_terbanyak') {
            $query->orderByDesc('freelancer_profiles.total_bulan_pengalaman')
                ->orderByDesc('freelancer_profiles.created_at');
        } else {
            $query->orderByDesc('freelancer_profiles.created_at');
        }
    }

    /**
     * @param  array<int, int|string>  $profileIds
     * @return array<int|string, int|string>
     */
    private function fetchShortlistMap(int|string $klienId, array $profileIds): array
    {
        if ($profileIds === []) {
            return [];
        }

        return TalentaTersimpan::query()
            ->where('klien_profile_id', $klienId)
            ->whereIn('freelancer_profile_id', $profileIds)
            ->pluck('id', 'freelancer_profile_id')
            ->toArray();
    }

    private function buildShortlistRelations(bool $hasKeahlianTables): array
    {
        $relations = ['freelancerProfile.user', 'freelancerProfile.tingkatPengalaman'];
        if ($hasKeahlianTables) {
            $relations['freelancerProfile.keahlian'] = $this->buildKeahlianEagerLoad();
        }

        return $relations;
    }

    /**
     * @param  Collection<int, TalentaTersimpan>  $items
     * @return array<int|string, array{rata_rata: float, jumlah: int}>
     */
    private function fetchRatingMapForShortlist(Collection $items): array
    {
        if ($items->isEmpty()) {
            return [];
        }

        $userIds = $items
            ->map(fn (TalentaTersimpan $item) => $item->freelancerProfile?->user_id)
            ->filter()
            ->unique()
            ->values()
            ->all();

        if ($userIds === []) {
            return [];
        }

        $ratingRows = $this->buildRatingAggregateQuery()
            ->whereIn('penerima_id', $userIds)
            ->get();

        $ratingMap = [];
        foreach ($ratingRows as $row) {
            $ratingMap[$row->penerima_id] = [
                'rata_rata' => round((float) $row->avg_rating, 1),
                'jumlah' => (int) $row->total_ulasan,
            ];
        }

        return $ratingMap;
    }

    /**
     * @param  array{
     *     extract_rating?: bool,
     *     is_shortlisted?: bool,
     *     shortlist_id?: int|string|null,
     *     undang_url?: string|null,
     *     is_terverifikasi?: bool|null,
     *     rata_rata_rating?: float,
     *     jumlah_ulasan?: int
     * }  $options
     */
    private function formatTalentaItem(
        FreelancerProfile $profile,
        bool $hasKeahlianTables,
        array $options = []
    ): array {
        $extractRating = (bool) ($options['extract_rating'] ?? false);
        $jumlahUlasan = $extractRating
            ? (int) ($profile->getAttribute('total_ulasan') ?? 0)
            : (int) ($options['jumlah_ulasan'] ?? 0);
        $rataRata = $extractRating
            ? ($jumlahUlasan > 0 ? round((float) $profile->getAttribute('avg_rating'), 1) : 0.0)
            : (float) ($options['rata_rata_rating'] ?? 0.0);

        $item = [
            'id' => $profile->id,
            'user_id' => $profile->user_id,
            'nama' => $profile->user?->name ?? 'Talenta',
            'foto_url' => $profile->foto_path ? route('freelancer-profile.public-photo', $profile->id) : null,
            'bio' => $profile->bio ?? '',
            'status_verifikasi' => $profile->status_verifikasi,
            'total_bulan_pengalaman' => (int) $profile->total_bulan_pengalaman,
            'tingkat_pengalaman' => $this->formatTingkatPengalaman($profile),
            'keahlian' => $this->formatKeahlianList($profile, $hasKeahlianTables),
            'rata_rata_rating' => $rataRata,
            'jumlah_ulasan' => $jumlahUlasan,
            'profil_url' => route('freelancer-profile.show', $profile->user_id),
            'undang_url' => $options['undang_url'] ?? null,
        ];

        if (array_key_exists('is_terverifikasi', $options) && $options['is_terverifikasi'] !== null) {
            return ['is_terverifikasi' => (bool) $options['is_terverifikasi']] + $item;
        }

        $item['is_shortlisted'] = (bool) ($options['is_shortlisted'] ?? false);
        $item['shortlist_id'] = $options['shortlist_id'] ?? null;

        return $item;
    }

    private function formatTingkatPengalaman(FreelancerProfile $profile): ?array
    {
        $tingkat = $profile->tingkatPengalaman;

        return $tingkat ? [
            'id' => $tingkat->id,
            'nama' => $tingkat->nama,
        ] : null;
    }

    /**
     * @return list<array{id: mixed, nama: mixed}>
     */
    private function formatKeahlianList(FreelancerProfile $profile, bool $hasKeahlianTables): array
    {
        if (! $hasKeahlianTables) {
            return [];
        }

        return $profile->keahlian
            ->map(fn ($k) => ['id' => $k->id, 'nama' => $k->nama])
            ->values()
            ->all();
    }

    private function normalizeSearchKeyword(array $filters): ?string
    {
        if (empty($filters[self::FILTER_KEY_QUERY])) {
            return null;
        }

        $keyword = mb_strtolower(trim((string) $filters[self::FILTER_KEY_QUERY]));

        return $keyword !== '' ? $keyword : null;
    }

    private function matchesShortlistKeyword(array $item, string $keyword): bool
    {
        $talenta = $item['talenta'] ?? null;
        $nama = mb_strtolower((string) (is_array($talenta) ? ($talenta['nama'] ?? '') : ''));
        $bio = mb_strtolower((string) (is_array($talenta) ? ($talenta['bio'] ?? '') : ''));
        $catatan = mb_strtolower((string) ($item['catatan'] ?? ''));

        return str_contains($nama, $keyword)
            || str_contains($bio, $keyword)
            || str_contains($catatan, $keyword);
    }

    private function findOrCreateShortlist(int|string $klienProfileId, int|string $freelancerProfileId, ?string $catatan): TalentaTersimpan
    {
        return TalentaTersimpan::firstOrCreate(
            [
                'klien_profile_id' => $klienProfileId,
                'freelancer_profile_id' => $freelancerProfileId,
            ],
            [
                'catatan' => $catatan,
            ]
        );
    }

    private function catatLogPenyimpananShortlist(int|string $userId, TalentaTersimpan $shortlist): void
    {
        $this->logAktivitasService->catat(
            $userId,
            'menyimpan_talenta_shortlist',
            $shortlist,
            null,
            $shortlist->toArray()
        );
    }

    private function assertKepemilikanShortlist(KlienProfile $klien, TalentaTersimpan $shortlist): void
    {
        if ($shortlist->klien_profile_id !== $klien->id) {
            abort(403, 'Akses ditolak: Anda tidak memiliki wewenang atas shortlist ini.');
        }
    }
}
