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
use Illuminate\Validation\ValidationException;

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
     * Mengambil daftar lowongan milik klien dengan filter, status pelamar, dan penanda proyek (UC-12).
     *
     * @param  array{
     *     status?: string,
     *     mode?: string,
     *     q?: string,
     *     sort?: string
     * }  $filters
     */
    public function getLowonganKlien(KlienProfile $klien, array $filters = [], int $perPage = 10): array
    {
        $query = Lowongan::with(['kategori'])
            ->where('klien_profile_id', $klien->id);

        // Filter status: aktif, draf, ditutup, dibatalkan
        if (! empty($filters['status']) && in_array($filters['status'], ['aktif', 'draf', 'ditutup', 'dibatalkan'], true)) {
            $query->where('status', $filters['status']);
        }

        // Filter mode: Freelance, Karier
        if (! empty($filters['mode']) && in_array($filters['mode'], ['Freelance', 'Karier'], true)) {
            $query->where('mode', $filters['mode']);
        }

        // Search kata kunci
        if (! empty($filters['q'])) {
            $q = trim((string) $filters['q']);
            $query->where(function (Builder $builder) use ($q) {
                $builder->where('judul', 'like', "%{$q}%")
                    ->orWhere('deskripsi', 'like', "%{$q}%");
            });
        }

        // Sorting
        $sort = $filters['sort'] ?? 'terbaru';
        match ($sort) {
            'terlama' => $query->orderBy('created_at', 'asc'),
            'tenggat' => $query->orderBy('tenggat', 'asc'),
            'budget_tinggi' => $query->orderByDesc('anggaran_maks'),
            default => $query->orderByDesc('created_at'),
        };

        // Ringkasan metrik statistik untuk badge tab klien (bebas N+1)
        $counts = DB::table('lowongan')
            ->where('klien_profile_id', $klien->id)
            ->whereNull('deleted_at')
            ->selectRaw("
                count(*) as total,
                coalesce(sum(case when status = 'aktif' then 1 else 0 end), 0) as total_aktif,
                coalesce(sum(case when status = 'draf' then 1 else 0 end), 0) as total_draf,
                coalesce(sum(case when status = 'ditutup' then 1 else 0 end), 0) as total_ditutup,
                coalesce(sum(case when status = 'dibatalkan' then 1 else 0 end), 0) as total_dibatalkan
            ")
            ->first();

        $paginator = $query->paginate($perPage)->withQueryString();

        // Batch pre-fetch pelamar count dan status proyek untuk mencegah N+1
        $lowonganIds = $paginator->getCollection()->pluck('id')->toArray();

        $pelamarCounts = [];
        $proyekLowonganIds = [];

        if (! empty($lowonganIds)) {
            $pelamarCounts = DB::table('lamaran')
                ->whereIn('lowongan_id', $lowonganIds)
                ->groupBy('lowongan_id')
                ->select('lowongan_id', DB::raw('count(*) as count'))
                ->pluck('count', 'lowongan_id')
                ->toArray();

            $proyekLowonganIds = DB::table('proyek')
                ->join('lamaran', 'proyek.lamaran_id', '=', 'lamaran.id')
                ->whereIn('lamaran.lowongan_id', $lowonganIds)
                ->pluck('lamaran.lowongan_id')
                ->unique()
                ->toArray();
        }

        $items = $paginator->getCollection()->map(function (Lowongan $item) use ($pelamarCounts, $proyekLowonganIds) {
            $pelamarCount = (int) ($pelamarCounts[$item->id] ?? 0);
            $isMenjadiProyek = in_array($item->id, $proyekLowonganIds, true);
            $canEdit = $pelamarCount === 0;
            $canDelete = ! $isMenjadiProyek;
            $canDuplicate = ! $item->isDraf() && ! $item->trashed();
            $canClose = $item->isAktif();
            $canCancel = ! $item->isDibatalkan();

            return [
                'id' => $item->id,
                'judul' => $item->judul,
                'deskripsi' => $item->deskripsi,
                'mode' => $item->mode->value,
                'status' => $item->status->value,
                'anggaran_min' => (float) $item->anggaran_min,
                'anggaran_maks' => (float) $item->anggaran_maks,
                'tenggat' => $item->tenggat?->format('Y-m-d'),
                'tenggat_formatted' => $item->tenggat?->translatedFormat('d M Y') ?? '-',
                'waktu_terbit' => $item->waktu_terbit?->toIso8601String(),
                'created_at' => $item->created_at?->toIso8601String(),
                'kategori' => $item->kategori ? [
                    'id' => $item->kategori->id,
                    'nama' => $item->kategori->nama,
                ] : null,
                'pelamar_count' => $pelamarCount,
                'is_menjadi_proyek' => $isMenjadiProyek,
                'can_edit' => $canEdit,
                'can_delete' => $canDelete,
                'can_duplicate' => $canDuplicate,
                'can_close' => $canClose,
                'can_cancel' => $canCancel,
            ];
        });

        return [
            'data' => $items->values()->all(),
            'current_page' => $paginator->currentPage(),
            'last_page' => $paginator->lastPage(),
            'per_page' => $paginator->perPage(),
            'total' => $paginator->total(),
            'links' => $paginator->linkCollection()->toArray(),
            'stats' => [
                'total' => (int) ($counts->total ?? 0),
                'total_aktif' => (int) ($counts->total_aktif ?? 0),
                'total_draf' => (int) ($counts->total_draf ?? 0),
                'total_ditutup' => (int) ($counts->total_ditutup ?? 0),
                'total_dibatalkan' => (int) ($counts->total_dibatalkan ?? 0),
            ],
        ];
    }

    /**
     * Memperbarui detail lowongan milik Klien (hanya jika belum ada pelamar) (UC-12).
     *
     * @param  array{
     *     kategori_id: int,
     *     mode: string,
     *     judul: string,
     *     deskripsi: string,
     *     anggaran_min: string|float|int,
     *     anggaran_maks: string|float|int,
     *     tenggat: string,
     *     action?: string
     * }  $data
     */
    public function updateLowongan(KlienProfile $klien, Lowongan $lowongan, array $data): Lowongan
    {
        if ($lowongan->klien_profile_id !== $klien->id) {
            abort(403, 'Akses ditolak: Anda bukan pemilik lowongan ini.');
        }

        // Aturan 3a (Sudah ada pelamar): Sistem WAJIB menolak pengubahan detail lowongan
        if ($lowongan->hasPelamar()) {
            throw ValidationException::withMessages([
                'lowongan' => 'Detail lowongan tidak dapat diubah karena sudah ada pelamar yang mendaftar.',
            ]);
        }

        return DB::transaction(function () use ($klien, $lowongan, $data) {
            $dataLama = $lowongan->toArray();

            $isPublish = ($data['action'] ?? '') === 'publish';
            $status = $lowongan->status;
            $waktuTerbit = $lowongan->waktu_terbit;

            if ($isPublish && $lowongan->isDraf()) {
                $status = StatusLowongan::AKTIF;
                $waktuTerbit = now();
            }

            $lowongan->update([
                'mode' => $data['mode'],
                'kategori_id' => $data['kategori_id'],
                'judul' => $data['judul'],
                'deskripsi' => $data['deskripsi'],
                'anggaran_min' => $data['anggaran_min'],
                'anggaran_maks' => $data['anggaran_maks'],
                'tenggat' => $data['tenggat'],
                'status' => $status,
                'waktu_terbit' => $waktuTerbit,
            ]);

            $this->logAktivitasService->catat(
                $klien->user_id,
                'mengubah_detail_lowongan',
                $lowongan,
                $dataLama,
                $lowongan->fresh()->toArray()
            );

            return $lowongan->load(['kategori', 'klienProfile']);
        });
    }

    /**
     * Menutup lowongan yang sedang aktif (UC-12).
     */
    public function tutupLowongan(KlienProfile $klien, Lowongan $lowongan): Lowongan
    {
        if ($lowongan->klien_profile_id !== $klien->id) {
            abort(403, 'Akses ditolak: Anda bukan pemilik lowongan ini.');
        }

        if (! $lowongan->isAktif()) {
            throw ValidationException::withMessages([
                'lowongan' => 'Hanya lowongan berstatus aktif yang dapat ditutup.',
            ]);
        }

        return DB::transaction(function () use ($klien, $lowongan) {
            $dataLama = $lowongan->toArray();

            $lowongan->update([
                'status' => StatusLowongan::DITUTUP,
            ]);

            $this->logAktivitasService->catat(
                $klien->user_id,
                'menutup_lowongan',
                $lowongan,
                $dataLama,
                $lowongan->fresh()->toArray()
            );

            return $lowongan;
        });
    }

    /**
     * Membatalkan lowongan milik Klien (UC-12).
     */
    public function batalkanLowongan(KlienProfile $klien, Lowongan $lowongan): Lowongan
    {
        if ($lowongan->klien_profile_id !== $klien->id) {
            abort(403, 'Akses ditolak: Anda bukan pemilik lowongan ini.');
        }

        if ($lowongan->isDibatalkan()) {
            throw ValidationException::withMessages([
                'lowongan' => 'Lowongan ini sudah dalam status dibatalkan.',
            ]);
        }

        return DB::transaction(function () use ($klien, $lowongan) {
            $dataLama = $lowongan->toArray();

            $lowongan->update([
                'status' => StatusLowongan::DIBATALKAN,
            ]);

            $this->logAktivitasService->catat(
                $klien->user_id,
                'membatalkan_lowongan',
                $lowongan,
                $dataLama,
                $lowongan->fresh()->toArray()
            );

            return $lowongan;
        });
    }

    /**
     * Menghapus lowongan dengan Soft Deletes (UC-12).
     */
    public function hapusLowongan(KlienProfile $klien, Lowongan $lowongan): void
    {
        if ($lowongan->klien_profile_id !== $klien->id) {
            abort(403, 'Akses ditolak: Anda bukan pemilik lowongan ini.');
        }

        // Aturan 5b (Sudah menjadi proyek): Sistem WAJIB menolak penghapusan jika lowongan sudah berelasi ke proyek
        if ($lowongan->isMenjadiProyek()) {
            throw ValidationException::withMessages([
                'lowongan' => 'Lowongan tidak dapat dihapus karena sudah berlanjut menjadi proyek.',
            ]);
        }

        DB::transaction(function () use ($klien, $lowongan) {
            $dataLama = $lowongan->toArray();

            $lowongan->delete();

            $this->logAktivitasService->catat(
                $klien->user_id,
                'menghapus_lowongan',
                $lowongan,
                $dataLama,
                null
            );
        });
    }

    /**
     * Menggandakan lowongan terbit menjadi draf baru (UC-36).
     */
    public function gandakanLowongan(KlienProfile $klien, Lowongan $lowongan): Lowongan
    {
        if ($lowongan->klien_profile_id !== $klien->id) {
            abort(403, 'Akses ditolak: Anda bukan pemilik lowongan ini.');
        }

        // Aturan 2a: Lowongan yang sudah soft deleted tidak dapat digandakan
        if ($lowongan->trashed()) {
            throw ValidationException::withMessages([
                'lowongan' => 'Lowongan yang sudah dihapus tidak dapat digandakan.',
            ]);
        }

        // Hanya lowongan yang pernah terbit (status aktif, ditutup, atau dibatalkan)
        if ($lowongan->isDraf()) {
            throw ValidationException::withMessages([
                'lowongan' => 'Hanya lowongan yang pernah terbit (aktif, ditutup, atau dibatalkan) yang dapat digandakan.',
            ]);
        }

        return DB::transaction(function () use ($klien, $lowongan) {
            /** @var Lowongan $salinan */
            $salinan = Lowongan::create([
                'klien_profile_id' => $klien->id,
                'kategori_id' => $lowongan->kategori_id,
                'mode' => $lowongan->mode,
                'judul' => $lowongan->judul,
                'deskripsi' => $lowongan->deskripsi,
                'anggaran_min' => $lowongan->anggaran_min,
                'anggaran_maks' => $lowongan->anggaran_maks,
                'tenggat' => null, // Wajib dikosongkan (UC-36)
                'status' => StatusLowongan::DRAF, // Record baru berstatus DRAF
                'waktu_terbit' => null,
            ]);

            // Data pelamar, berkas lamaran, dan proyek tidak disalin (hanya record baru di atas)
            $this->logAktivitasService->catat(
                $klien->user_id,
                'menggandakan_lowongan',
                $salinan,
                ['lowongan_asal_id' => $lowongan->id],
                $salinan->toArray()
            );

            return $salinan->load(['kategori', 'klienProfile']);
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
