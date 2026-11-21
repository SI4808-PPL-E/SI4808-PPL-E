<?php

declare(strict_types=1);

namespace App\Modules\Lowongan\Services;

use App\Modules\Lowongan\Enums\StatusLowongan;
use App\Modules\Lowongan\Models\KategoriKeahlian;
use App\Modules\Lowongan\Models\Lowongan;
use App\Modules\Lowongan\Models\LowonganTersimpan;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Shared\Services\LogAktivitasService;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class LowonganService
{
    public function __construct(
        protected LogAktivitasService $logAktivitasService
    ) {}

    /**
     * Mengambil daftar seluruh kategori keahlian aktif untuk dropdown form.
     *
     * @return Collection<int, KategoriKeahlian>
     */
    public function getKategoriAktif(): Collection
    {
        return KategoriKeahlian::aktif()->orderBy('nama')->get();
    }

    /**
     * Membuat lowongan baru sebagai Draf atau Terbit (Aktif).
     *
     * @param  array{
     *     kategori_id: int,
     *     mode: string,
     *     judul: string,
     *     deskripsi: string,
     *     anggaran_min: string|float|int,
     *     anggaran_maks: string|float|int,
     *     tenggat: string,
     *     action: string
     * }  $data
     */
    public function buatLowongan(KlienProfile $klien, array $data): Lowongan
    {
        return DB::transaction(function () use ($klien, $data) {
            $isPublish = ($data['action'] ?? '') === 'publish';
            $status = $isPublish ? StatusLowongan::AKTIF : StatusLowongan::DRAF;
            $waktuTerbit = $isPublish ? now() : null;

            /** @var Lowongan $lowongan */
            $lowongan = Lowongan::create([
                'klien_profile_id' => $klien->id,
                'kategori_id' => $data['kategori_id'],
                'mode' => $data['mode'],
                'judul' => $data['judul'],
                'deskripsi' => $data['deskripsi'],
                'anggaran_min' => $data['anggaran_min'],
                'anggaran_maks' => $data['anggaran_maks'],
                'tenggat' => $data['tenggat'],
                'status' => $status,
                'waktu_terbit' => $waktuTerbit,
            ]);

            // Catat log aktivitas (Aturan Keras #8 & NFR-12)
            $aksiLog = $isPublish ? 'menerbitkan_lowongan' : 'menyimpan_draf_lowongan';
            $this->logAktivitasService->catat(
                $klien->user_id,
                $aksiLog,
                $lowongan,
                null,
                $lowongan->toArray()
            );

            return $lowongan->load(['kategori', 'klienProfile']);
        });
    }

    /**
     * Mengambil daftar lowongan aktif untuk penelusuran (UC-13).
     *
     * @param  array{
     *     q?: string,
     *     mode?: string,
     *     kategori_id?: int|string,
     *     min_anggaran?: numeric,
     *     max_anggaran?: numeric,
     *     sort?: string
     * }  $filters
     */
    public function getLowonganAktif(array $filters = [], int $perPage = 10, ?int $freelancerProfileId = null): array
    {
        $query = Lowongan::with(['klienProfile.user', 'kategori'])
            ->aktif()
            ->where('tenggat', '>=', now()->toDateString());

        // Pencarian kata kunci
        if (! empty($filters['q'])) {
            $q = trim((string) $filters['q']);
            $query->where(function (Builder $builder) use ($q) {
                $builder->where('judul', 'like', "%{$q}%")
                    ->orWhere('deskripsi', 'like', "%{$q}%")
                    ->orWhereHas('klienProfile', function (Builder $klienQuery) use ($q) {
                        $klienQuery->where('nama_organisasi', 'like', "%{$q}%");
                    });
            });
        }

        // Filter Mode Lowongan
        if (! empty($filters['mode']) && in_array($filters['mode'], ['Freelance', 'Karier'], true)) {
            $query->where('mode', $filters['mode']);
        }

        // Filter Kategori
        if (! empty($filters['kategori_id'])) {
            $query->where('kategori_id', $filters['kategori_id']);
        }

        // Filter Rentang Anggaran
        if (! empty($filters['min_anggaran'])) {
            $query->where('anggaran_maks', '>=', (float) $filters['min_anggaran']);
        }
        if (! empty($filters['max_anggaran'])) {
            $query->where('anggaran_min', '<=', (float) $filters['max_anggaran']);
        }

        // Urutan
        $sort = $filters['sort'] ?? 'terbaru';
        match ($sort) {
            'budget_tinggi' => $query->orderByDesc('anggaran_maks'),
            'tenggat' => $query->orderBy('tenggat', 'asc'),
            'relevan' => $query->orderByDesc('waktu_terbit'),
            default => $query->orderByDesc('created_at'),
        };

        $paginator = $query->paginate($perPage)->withQueryString();

        $bookmarkedIds = [];
        if ($freelancerProfileId) {
            $bookmarkedIds = DB::table('lowongan_tersimpan')
                ->where('freelancer_profile_id', $freelancerProfileId)
                ->pluck('lowongan_id')
                ->toArray();
        }

        $items = $paginator->getCollection()->map(function (Lowongan $lowongan) use ($bookmarkedIds) {
            return [
                'id' => $lowongan->id,
                'judul' => $lowongan->judul,
                'deskripsi' => $lowongan->deskripsi,
                'mode' => $lowongan->mode->value,
                'status' => $lowongan->status->value,
                'anggaran_min' => (float) $lowongan->anggaran_min,
                'anggaran_maks' => (float) $lowongan->anggaran_maks,
                'tenggat' => $lowongan->tenggat?->format('Y-m-d'),
                'tenggat_formatted' => $lowongan->tenggat?->translatedFormat('d M Y') ?? '',
                'is_bookmarked' => in_array($lowongan->id, $bookmarkedIds, true),
                'kategori' => $lowongan->kategori ? [
                    'id' => $lowongan->kategori->id,
                    'nama' => $lowongan->kategori->nama,
                ] : null,
                'klien' => [
                    'id' => $lowongan->klienProfile?->id,
                    'nama_organisasi' => $lowongan->klienProfile?->nama_organisasi ?? 'Klien UMKM',
                    'jenis' => $lowongan->klienProfile?->jenis ?? 'UMKM',
                    'alamat' => $lowongan->klienProfile?->alamat ?? 'Indonesia',
                    'nama_kontak' => $lowongan->klienProfile?->user?->name ?? 'Klien',
                ],
                'pelamar_count' => DB::table('lamaran')->where('lowongan_id', $lowongan->id)->count(),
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
     * Mengambil daftar lowongan tersimpan/bookmark beserta status dan catatan (UC-14).
     */
    public function getLowonganTersimpan(FreelancerProfile $freelancer, array $filters = []): array
    {
        $items = LowonganTersimpan::with([
            'lowongan' => function ($q) {
                $q->withTrashed()->with(['klienProfile.user', 'kategori']);
            },
        ])
            ->where('freelancer_profile_id', $freelancer->id)
            ->latest('created_at')
            ->get();

        $appliedLowonganIds = DB::table('lamaran')
            ->where('freelancer_profile_id', $freelancer->id)
            ->pluck('lowongan_id')
            ->toArray();

        $transformed = $items->map(function (LowonganTersimpan $item) use ($appliedLowonganIds) {
            $lowongan = $item->lowongan;
            $isClosed = ! $lowongan || $lowongan->trashed() || $lowongan->status !== StatusLowongan::AKTIF;

            $diffDays = 0;
            $isDeadlineNear = false;
            if ($lowongan && $lowongan->tenggat) {
                $today = Carbon::now()->startOfDay();
                $deadline = Carbon::parse($lowongan->tenggat)->startOfDay();
                $diffDays = (int) $today->diffInDays($deadline, false);
                $isDeadlineNear = $diffDays >= 0 && $diffDays <= 2;
            }

            return [
                'id' => $item->id,
                'lowongan_id' => $item->lowongan_id,
                'catatan' => $item->catatan ?? '',
                'disimpan_pada' => $item->created_at?->diffForHumans() ?? 'Baru saja',
                'created_at' => $item->created_at?->toIso8601String(),
                'sudah_dilamar' => in_array($item->lowongan_id, $appliedLowonganIds, true),
                'mendekati_tenggat' => $isDeadlineNear,
                'sisa_hari_tenggat' => $diffDays,
                'is_aktif' => ! $isClosed,
                'lowongan' => $lowongan ? [
                    'id' => $lowongan->id,
                    'judul' => $lowongan->judul,
                    'deskripsi' => $lowongan->deskripsi,
                    'mode' => $lowongan->mode->value,
                    'status' => $lowongan->status->value,
                    'anggaran_min' => (float) $lowongan->anggaran_min,
                    'anggaran_maks' => (float) $lowongan->anggaran_maks,
                    'tenggat' => $lowongan->tenggat?->format('Y-m-d'),
                    'tenggat_formatted' => $lowongan->tenggat?->translatedFormat('d M Y') ?? '',
                    'kategori' => $lowongan->kategori ? [
                        'id' => $lowongan->kategori->id,
                        'nama' => $lowongan->kategori->nama,
                    ] : null,
                    'klien' => [
                        'nama_organisasi' => $lowongan->klienProfile?->nama_organisasi ?? 'Klien UMKM',
                        'jenis' => $lowongan->klienProfile?->jenis ?? 'UMKM',
                        'alamat' => $lowongan->klienProfile?->alamat ?? 'Indonesia',
                        'nama_kontak' => $lowongan->klienProfile?->user?->name ?? 'Klien',
                    ],
                    'pelamar_count' => DB::table('lamaran')->where('lowongan_id', $lowongan->id)->count(),
                ] : null,
            ];
        });

        // Filter pencarian teks lokal (kata kunci judul, klien, catatan) jika disediakan
        if (! empty($filters['q'])) {
            $q = mb_strtolower(trim((string) $filters['q']));
            $transformed = $transformed->filter(function (array $item) use ($q) {
                $judul = mb_strtolower((string) ($item['lowongan']['judul'] ?? ''));
                $klien = mb_strtolower((string) ($item['lowongan']['klien']['nama_organisasi'] ?? ''));
                $catatan = mb_strtolower((string) ($item['catatan'] ?? ''));

                return str_contains($judul, $q) || str_contains($klien, $q) || str_contains($catatan, $q);
            });
        }

        return $transformed->values()->all();
    }

    /**
     * Mengambil statistik kuota lamaran harian freelancer untuk widget sidebar.
     */
    public function getFreelancerQuotaStats(FreelancerProfile $freelancer): array
    {
        $tingkat = $freelancer->tingkatPengalaman;
        $kuotaHarian = $tingkat ? (int) $tingkat->kuota_lamaran_harian : 10;

        $lamaranHariIni = DB::table('lamaran')
            ->where('freelancer_profile_id', $freelancer->id)
            ->whereDate('created_at', today())
            ->count();

        $sisaKuota = max(0, $kuotaHarian - $lamaranHariIni);

        return [
            'kuota_harian' => $kuotaHarian,
            'terpakai' => $lamaranHariIni,
            'sisa' => $sisaKuota,
            'tier_nama' => $tingkat?->nama ?? 'Menengah',
        ];
    }

    /**
     * Menyimpan atau menghapus (toggle) lowongan dari bookmark.
     */
    public function toggleBookmark(FreelancerProfile $freelancer, Lowongan $lowongan, ?string $catatan = null): array
    {
        $existing = LowonganTersimpan::where('freelancer_profile_id', $freelancer->id)
            ->where('lowongan_id', $lowongan->id)
            ->first();

        if ($existing) {
            $existing->delete();
            $this->logAktivitasService->catat(
                $freelancer->user_id,
                'menghapus_bookmark_lowongan',
                $lowongan,
                ['lowongan_id' => $lowongan->id],
                null
            );

            return [
                'status' => 'removed',
                'is_bookmarked' => false,
                'message' => 'Lowongan berhasil dihapus dari daftar tersimpan.',
            ];
        }

        $bookmark = LowonganTersimpan::create([
            'freelancer_profile_id' => $freelancer->id,
            'lowongan_id' => $lowongan->id,
            'catatan' => $catatan,
        ]);

        $this->logAktivitasService->catat(
            $freelancer->user_id,
            'menyimpan_bookmark_lowongan',
            $bookmark,
            null,
            $bookmark->toArray()
        );

        return [
            'status' => 'added',
            'is_bookmarked' => true,
            'bookmark_id' => $bookmark->id,
            'message' => 'Lowongan berhasil disimpan ke daftar bookmark.',
        ];
    }

    /**
     * Memperbarui catatan strategi pribadi pada suatu bookmark.
     */
    public function updateCatatanBookmark(FreelancerProfile $freelancer, LowonganTersimpan $bookmark, ?string $catatan): LowonganTersimpan
    {
        if ($bookmark->freelancer_profile_id !== $freelancer->id) {
            abort(403, 'Akses ditolak: Anda tidak memiliki wewenang atas bookmark ini.');
        }

        $dataLama = $bookmark->toArray();
        $bookmark->update(['catatan' => $catatan]);

        $this->logAktivitasService->catat(
            $freelancer->user_id,
            'mengubah_catatan_bookmark',
            $bookmark,
            $dataLama,
            $bookmark->toArray()
        );

        return $bookmark;
    }

    /**
     * Menghapus sebuah bookmark lowongan.
     */
    public function hapusBookmark(FreelancerProfile $freelancer, LowonganTersimpan $bookmark): void
    {
        if ($bookmark->freelancer_profile_id !== $freelancer->id) {
            abort(403, 'Akses ditolak: Anda tidak memiliki wewenang atas bookmark ini.');
        }

        $this->logAktivitasService->catat(
            $freelancer->user_id,
            'menghapus_bookmark_lowongan',
            $bookmark,
            $bookmark->toArray(),
            null
        );

        $bookmark->delete();
    }

    /**
     * Menghapus seluruh bookmark lowongan milik seorang freelancer.
     */
    public function hapusSemuaBookmark(FreelancerProfile $freelancer): int
    {
        $count = LowonganTersimpan::where('freelancer_profile_id', $freelancer->id)->count();
        LowonganTersimpan::where('freelancer_profile_id', $freelancer->id)->delete();

        $this->logAktivitasService->catat(
            $freelancer->user_id,
            'menghapus_semua_bookmark_lowongan',
            $freelancer,
            ['total_dihapus' => $count],
            null
        );

        return $count;
    }
}
