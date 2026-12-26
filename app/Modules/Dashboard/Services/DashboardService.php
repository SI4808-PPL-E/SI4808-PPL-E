<?php

declare(strict_types=1);

namespace App\Modules\Dashboard\Services;

use App\Models\User;
use App\Modules\Konfigurasi\Services\ConfigurationService;
use App\Modules\Lamaran\Enums\StatusLamaran;
use App\Modules\Lamaran\Models\Lamaran;
use App\Modules\Lamaran\Services\LamaranService;
use App\Modules\Lowongan\Enums\StatusLowongan;
use App\Modules\Lowongan\Models\Lowongan;
use App\Modules\Lowongan\Models\LowonganTersimpan;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\TingkatPengalaman;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\LogAktivitas;
use App\Modules\Shared\Models\Pengumuman;
use App\Modules\Ulasan\Models\Ulasan;
use App\Modules\Verifikasi\Enums\StatusPengajuan;
use App\Modules\Verifikasi\Models\PengajuanVerifikasi;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;

class DashboardService
{
    public function __construct(
        protected LamaranService $lamaranService,
        protected ConfigurationService $configurationService,
    ) {}

    /**
     * Mengambil data agregat dan pengumuman untuk tampilan dashboard sesuai role pengguna.
     */
    public function getDashboardData(User $user): array
    {
        $role = $user->role instanceof Role ? $user->role->value : (string) $user->role;
        $summary = [];
        $lowonganFeed = [];

        if ($user->isFreelancer()) {
            $profile = $user->freelancerProfile;
            $pendidikanCount = 0;
            $pengalamanCount = 0;
            $portofolioCount = 0;
            $lamaranCount = 0;
            $lamaranDiterimaCount = 0;
            $proyekAktifCount = 0;
            $proyekSelesaiCount = 0;
            $totalNilaiProyekSelesai = 0.0;
            $ratingAvg = null;
            $ratingCount = 0;
            $bookmarkCount = 0;
            $kuota = [
                'terpakai' => 0,
                'batas' => null,
                'tersisa' => null,
                'tingkat' => null,
            ];

            if ($profile !== null) {
                $profile->loadMissing('tingkatPengalaman');

                $counts = DB::selectOne(
                    'SELECT
                        (SELECT COUNT(*) FROM riwayat_pendidikan WHERE freelancer_profile_id = ?) AS pendidikan_count,
                        (SELECT COUNT(*) FROM pengalaman_kerja WHERE freelancer_profile_id = ?) AS pengalaman_count,
                        (SELECT COUNT(*) FROM portofolio WHERE freelancer_profile_id = ?) AS portofolio_count,
                        (SELECT COUNT(*) FROM lamaran WHERE freelancer_profile_id = ?) AS lamaran_count,
                        (SELECT COUNT(*) FROM lamaran WHERE freelancer_profile_id = ? AND status = ?) AS lamaran_diterima_count,
                        (SELECT COUNT(*) FROM proyek WHERE freelancer_profile_id = ? AND status = ?) AS proyek_aktif_count,
                        (SELECT COUNT(*) FROM proyek WHERE freelancer_profile_id = ? AND status = ?) AS proyek_selesai_count,
                        (SELECT COALESCE(SUM(harga_disepakati), 0) FROM proyek WHERE freelancer_profile_id = ? AND status = ?) AS total_nilai_proyek_selesai,
                        (SELECT AVG(rating) FROM ulasan WHERE penerima_id = ? AND deleted_at IS NULL) AS rating_avg,
                        (SELECT COUNT(*) FROM ulasan WHERE penerima_id = ? AND deleted_at IS NULL) AS rating_count,
                        (SELECT COUNT(*) FROM lowongan_tersimpan WHERE freelancer_profile_id = ?) AS bookmark_count',
                    [
                        $profile->id,
                        $profile->id,
                        $profile->id,
                        $profile->id,
                        $profile->id,
                        StatusLamaran::ACCEPTED->value,
                        $profile->id,
                        StatusProyek::BERJALAN->value,
                        $profile->id,
                        StatusProyek::SELESAI->value,
                        $profile->id,
                        StatusProyek::SELESAI->value,
                        $user->id,
                        $user->id,
                        $profile->id,
                    ]
                );

                $pendidikanCount = (int) ($counts->pendidikan_count ?? 0);
                $pengalamanCount = (int) ($counts->pengalaman_count ?? 0);
                $portofolioCount = (int) ($counts->portofolio_count ?? 0);
                $lamaranCount = (int) ($counts->lamaran_count ?? 0);
                $lamaranDiterimaCount = (int) ($counts->lamaran_diterima_count ?? 0);
                $proyekAktifCount = (int) ($counts->proyek_aktif_count ?? 0);
                $proyekSelesaiCount = (int) ($counts->proyek_selesai_count ?? 0);
                $totalNilaiProyekSelesai = (float) ($counts->total_nilai_proyek_selesai ?? 0);
                $ratingAvg = $counts->rating_avg !== null ? round((float) $counts->rating_avg, 1) : null;
                $ratingCount = (int) ($counts->rating_count ?? 0);
                $bookmarkCount = (int) ($counts->bookmark_count ?? 0);
                $kuota = $this->lamaranService->ringkasanKuota($profile);
            }

            $kelengkapan = 0;
            if (! empty(trim((string) $profile?->bio))) {
                $kelengkapan += 20;
            }
            if (! empty($profile?->foto_path)) {
                $kelengkapan += 20;
            }
            if ($pendidikanCount > 0) {
                $kelengkapan += 20;
            }
            if ($pengalamanCount > 0) {
                $kelengkapan += 20;
            }
            if ($portofolioCount > 0) {
                $kelengkapan += 20;
            }

            $summary = [
                'status_verifikasi' => $profile?->status_verifikasi ?? 'Belum Terverifikasi',
                'is_terverifikasi' => $profile?->isTerverifikasi() ?? false,
                'total_bulan_pengalaman' => $profile?->total_bulan_pengalaman ?? 0,
                'tingkat_pengalaman' => $profile?->tingkatPengalaman?->nama ?? $this->resolveTingkatFallback($profile?->total_bulan_pengalaman ?? 0),
                'pendidikan_count' => $pendidikanCount,
                'pengalaman_count' => $pengalamanCount,
                'portofolio_count' => $portofolioCount,
                'bio' => $profile?->bio,
                'has_foto' => ! empty($profile?->foto_path),
                'kelengkapan_profil' => $kelengkapan,
                'kuota' => $kuota,
                'lamaran_count' => $lamaranCount,
                'proyek_aktif_count' => $proyekAktifCount,
                'bookmark_count' => $bookmarkCount,
                'my_stats' => [
                    'lamaran_diterima_count' => $lamaranDiterimaCount,
                    'rasio_diterima' => $lamaranCount > 0 ? (int) round(($lamaranDiterimaCount / $lamaranCount) * 100) : 0,
                    'proyek_selesai_count' => $proyekSelesaiCount,
                    'total_nilai_proyek_selesai' => $totalNilaiProyekSelesai,
                    'rating_avg' => $ratingAvg,
                    'rating_count' => $ratingCount,
                ],
            ];

            $lowonganFeed = $this->getFreelancerJobFeed($profile);
        } elseif ($user->isKlien()) {
            $profile = $user->klienProfile;
            $lowonganCount = 0;
            $lowonganAktifCount = 0;
            $lowonganDrafCount = 0;
            $pelamarCount = 0;
            $proyekAktifCount = 0;
            $proyekSelesaiCount = 0;
            $recentLowongan = [];
            $recentProyek = [];

            if ($profile !== null) {
                $klienCounts = DB::selectOne(
                    'SELECT
                        (SELECT COUNT(*) FROM lowongan WHERE klien_profile_id = ? AND deleted_at IS NULL) AS lowongan_count,
                        (SELECT COUNT(*) FROM lowongan WHERE klien_profile_id = ? AND status = ? AND deleted_at IS NULL) AS lowongan_aktif_count,
                        (SELECT COUNT(*) FROM lowongan WHERE klien_profile_id = ? AND status = ? AND deleted_at IS NULL) AS lowongan_draf_count,
                        (SELECT COUNT(*) FROM lamaran INNER JOIN lowongan ON lowongan.id = lamaran.lowongan_id WHERE lowongan.klien_profile_id = ? AND lowongan.deleted_at IS NULL) AS pelamar_count,
                        (SELECT COUNT(*) FROM proyek WHERE klien_profile_id = ? AND status = ?) AS proyek_aktif_count,
                        (SELECT COUNT(*) FROM proyek WHERE klien_profile_id = ? AND status = ?) AS proyek_selesai_count',
                    [
                        $profile->id,
                        $profile->id,
                        StatusLowongan::AKTIF->value,
                        $profile->id,
                        StatusLowongan::DRAF->value,
                        $profile->id,
                        $profile->id,
                        StatusProyek::BERJALAN->value,
                        $profile->id,
                        StatusProyek::SELESAI->value,
                    ]
                );

                $lowonganCount = (int) ($klienCounts->lowongan_count ?? 0);
                $lowonganAktifCount = (int) ($klienCounts->lowongan_aktif_count ?? 0);
                $lowonganDrafCount = (int) ($klienCounts->lowongan_draf_count ?? 0);
                $pelamarCount = (int) ($klienCounts->pelamar_count ?? 0);
                $proyekAktifCount = (int) ($klienCounts->proyek_aktif_count ?? 0);
                $proyekSelesaiCount = (int) ($klienCounts->proyek_selesai_count ?? 0);

                $recentLowonganModels = Lowongan::query()
                    ->where('klien_profile_id', $profile->id)
                    ->orderByDesc('created_at')
                    ->limit(4)
                    ->get();

                $recentIds = $recentLowonganModels->pluck('id')->all();
                $pelamarByLowongan = $recentIds !== []
                    ? Lamaran::query()
                        ->whereIn('lowongan_id', $recentIds)
                        ->selectRaw('lowongan_id, COUNT(*) AS total')
                        ->groupBy('lowongan_id')
                        ->pluck('total', 'lowongan_id')
                        ->all()
                    : [];

                $recentLowongan = $recentLowonganModels
                    ->map(fn (Lowongan $l) => [
                        'id' => $l->id,
                        'judul' => $l->judul,
                        'status' => $l->status instanceof StatusLowongan ? $l->status->value : (string) $l->status,
                        'mode' => is_object($l->mode) && property_exists($l->mode, 'value') ? $l->mode->value : (string) $l->mode,
                        'anggaran_min' => $l->anggaran_min !== null ? (float) $l->anggaran_min : null,
                        'anggaran_max' => $l->anggaran_max !== null ? (float) $l->anggaran_max : null,
                        'pelamar_count' => (int) ($pelamarByLowongan[$l->id] ?? 0),
                        'created_label' => $l->created_at?->locale('id')->diffForHumans() ?? 'Baru saja',
                    ])
                    ->values()
                    ->all();

                $recentProyek = Proyek::query()
                    ->where('klien_profile_id', $profile->id)
                    ->with(['freelancerProfile.user:id,name'])
                    ->orderByDesc('created_at')
                    ->limit(3)
                    ->get()
                    ->map(fn (Proyek $p) => [
                        'id' => $p->id,
                        'status' => $p->status instanceof StatusProyek ? $p->status->value : (string) $p->status,
                        'harga_disepakati' => $p->harga_disepakati !== null ? (float) $p->harga_disepakati : 0.0,
                        'freelancer_nama' => $p->freelancerProfile?->user?->name ?? 'Talenta',
                    ])
                    ->values()
                    ->all();
            }

            $kategoriList = DB::table('kategori_keahlian')
                ->where('aktif', true)
                ->orderBy('nama')
                ->limit(4)
                ->get(['id', 'nama'])
                ->map(fn ($k) => ['id' => (int) $k->id, 'nama' => (string) $k->nama])
                ->all();

            $summary = [
                'nama_organisasi' => $profile?->nama_organisasi ?? '-',
                'jenis_organisasi' => $profile?->jenis ?? '-',
                'alamat' => $profile?->alamat ?? '-',
                'email_verified' => $user->email_verified_at !== null,
                'lowongan_count' => $lowonganCount,
                'lowongan_aktif_count' => $lowonganAktifCount,
                'lowongan_draf_count' => $lowonganDrafCount,
                'pelamar_count' => $pelamarCount,
                'proyek_aktif_count' => $proyekAktifCount,
                'proyek_selesai_count' => $proyekSelesaiCount,
                'recent_lowongan' => $recentLowongan,
                'recent_proyek' => $recentProyek,
                'kategori_list' => $kategoriList,
            ];
        } elseif ($user->isAdmin()) {
            $summary = $this->getAdminSummary();
        }

        $pengumuman = $this->getActiveAnnouncementsForRole($role);

        return [
            'role' => $role,
            'summary' => $summary,
            'pengumuman' => $pengumuman,
            'lowongan_feed' => $lowonganFeed,
        ];
    }

    /**
     * Mengambil feed lowongan aktif terbaru untuk tampilan beranda Freelancer.
     *
     * @return list<array<string, mixed>>
     */
    protected function getFreelancerJobFeed(?FreelancerProfile $profile): array
    {
        $lowongans = Lowongan::query()
            ->aktif()
            ->with(['klienProfile', 'kategori'])
            ->orderByDesc('waktu_terbit')
            ->orderByDesc('created_at')
            ->limit(15)
            ->get();

        if ($lowongans->isEmpty()) {
            return [];
        }

        $lowonganIds = $lowongans->pluck('id')->all();
        $klienProfileIds = $lowongans->pluck('klien_profile_id')->filter()->unique()->values()->all();
        $klienUserIds = $lowongans->map(fn (Lowongan $l) => $l->klienProfile?->user_id)->filter()->unique()->values()->all();

        $bookmarkedIds = [];
        if ($profile !== null) {
            $bookmarkedIds = LowonganTersimpan::query()
                ->where('freelancer_profile_id', $profile->id)
                ->whereIn('lowongan_id', $lowonganIds)
                ->pluck('lowongan_id')
                ->all();
        }

        $lamaranCounts = [];
        $lamaranUnderReviewCounts = [];
        $lamaranAcceptedCounts = [];
        $lamaranStats = Lamaran::query()
            ->whereIn('lowongan_id', $lowonganIds)
            ->selectRaw('lowongan_id, status, COUNT(*) AS total')
            ->groupBy('lowongan_id', 'status')
            ->get();

        foreach ($lamaranStats as $row) {
            $lid = (int) $row->lowongan_id;
            $total = (int) $row->total;
            $statusVal = $row->status instanceof StatusLamaran ? $row->status->value : (string) $row->status;
            $lamaranCounts[$lid] = ($lamaranCounts[$lid] ?? 0) + $total;
            if ($statusVal === StatusLamaran::UNDER_REVIEW->value) {
                $lamaranUnderReviewCounts[$lid] = $total;
            } elseif ($statusVal === StatusLamaran::ACCEPTED->value) {
                $lamaranAcceptedCounts[$lid] = $total;
            }
        }

        $klienLowonganTotals = [];
        $klienLowonganAktif = [];
        if (! empty($klienProfileIds)) {
            $klienJobStats = Lowongan::query()
                ->whereIn('klien_profile_id', $klienProfileIds)
                ->selectRaw('klien_profile_id, status, COUNT(*) AS total')
                ->groupBy('klien_profile_id', 'status')
                ->get();

            foreach ($klienJobStats as $row) {
                $kid = (int) $row->klien_profile_id;
                $total = (int) $row->total;
                $statusVal = $row->status instanceof StatusLowongan ? $row->status->value : (string) $row->status;
                $klienLowonganTotals[$kid] = ($klienLowonganTotals[$kid] ?? 0) + $total;
                if ($statusVal === StatusLowongan::AKTIF->value) {
                    $klienLowonganAktif[$kid] = $total;
                }
            }
        }

        $klienProyekSelesai = [];
        $klienTotalSpent = [];
        if (! empty($klienProfileIds)) {
            $proyekStats = Proyek::query()
                ->whereIn('klien_profile_id', $klienProfileIds)
                ->whereIn('status', [StatusProyek::BERJALAN->value, StatusProyek::SELESAI->value])
                ->selectRaw('klien_profile_id, status, COUNT(*) AS total, COALESCE(SUM(harga_disepakati), 0) AS nilai')
                ->groupBy('klien_profile_id', 'status')
                ->get();

            foreach ($proyekStats as $row) {
                $kid = (int) $row->klien_profile_id;
                $statusVal = $row->status instanceof StatusProyek ? $row->status->value : (string) $row->status;
                $klienTotalSpent[$kid] = ($klienTotalSpent[$kid] ?? 0.0) + (float) $row->nilai;
                if ($statusVal === StatusProyek::SELESAI->value) {
                    $klienProyekSelesai[$kid] = (int) $row->total;
                }
            }
        }

        $klienRatings = [];
        $klienRecentReviews = [];
        if (! empty($klienUserIds)) {
            $ratingStats = Ulasan::query()
                ->whereIn('penerima_id', $klienUserIds)
                ->selectRaw('penerima_id, AVG(rating) AS avg_rating, COUNT(*) AS total')
                ->groupBy('penerima_id')
                ->get();

            foreach ($ratingStats as $row) {
                $klienRatings[(int) $row->penerima_id] = [
                    'avg' => round((float) $row->avg_rating, 1),
                    'count' => (int) $row->total,
                ];
            }

            $reviews = Ulasan::query()
                ->whereIn('penerima_id', $klienUserIds)
                ->with('pemberi:id,name')
                ->latest()
                ->limit(30)
                ->get();

            foreach ($reviews as $review) {
                $uid = (int) $review->penerima_id;
                if (count($klienRecentReviews[$uid] ?? []) >= 3) {
                    continue;
                }
                $klienRecentReviews[$uid][] = [
                    'id' => $review->id,
                    'rating' => (int) $review->rating,
                    'komentar' => $review->komentar,
                    'pemberi_nama' => $review->pemberi?->name ?? 'Freelancer JobMate',
                    'tanggal' => $review->created_at?->locale('id')->translatedFormat('d M Y') ?? '',
                ];
            }
        }

        return $lowongans
            ->map(function (Lowongan $lowongan) use (
                $bookmarkedIds,
                $lamaranCounts,
                $lamaranUnderReviewCounts,
                $lamaranAcceptedCounts,
                $klienLowonganTotals,
                $klienLowonganAktif,
                $klienProyekSelesai,
                $klienTotalSpent,
                $klienRatings,
                $klienRecentReviews
            ): array {
                $terbit = $lowongan->waktu_terbit ?? $lowongan->created_at;
                $kid = (int) $lowongan->klien_profile_id;
                $klienUserId = (int) ($lowongan->klienProfile?->user_id ?? 0);
                $ratingInfo = $klienRatings[$klienUserId] ?? null;

                return [
                    'id' => $lowongan->id,
                    'judul' => $lowongan->judul,
                    'deskripsi' => $lowongan->deskripsi,
                    'mode' => $lowongan->mode?->value ?? (string) $lowongan->mode,
                    'kategori_nama' => $lowongan->kategori?->nama ?? 'Umum',
                    'anggaran_min' => $lowongan->anggaran_min !== null ? (float) $lowongan->anggaran_min : null,
                    'anggaran_maks' => $lowongan->anggaran_maks !== null ? (float) $lowongan->anggaran_maks : null,
                    'tenggat' => $lowongan->tenggat?->locale('id')->translatedFormat('d M Y'),
                    'waktu_terbit_label' => $terbit ? $terbit->locale('id')->diffForHumans() : 'Baru diterbitkan',
                    'klien_profile_id' => $kid,
                    'klien_nama' => $lowongan->klienProfile?->nama_organisasi ?: 'Klien JobMate',
                    'klien_jenis' => $lowongan->klienProfile?->jenis ?: 'UMKM',
                    'klien_alamat' => $lowongan->klienProfile?->alamat ?: null,
                    'klien_lowongan_count' => (int) ($klienLowonganTotals[$kid] ?? 1),
                    'klien_lowongan_aktif_count' => (int) ($klienLowonganAktif[$kid] ?? 1),
                    'klien_proyek_selesai_count' => (int) ($klienProyekSelesai[$kid] ?? 0),
                    'klien_total_nilai_proyek' => (float) ($klienTotalSpent[$kid] ?? 0),
                    'klien_rating_avg' => $ratingInfo['avg'] ?? null,
                    'klien_rating_count' => $ratingInfo['count'] ?? 0,
                    'klien_ulasan_terbaru' => $klienRecentReviews[$klienUserId] ?? [],
                    'lamaran_count' => (int) ($lamaranCounts[$lowongan->id] ?? 0),
                    'lamaran_under_review_count' => (int) ($lamaranUnderReviewCounts[$lowongan->id] ?? 0),
                    'lamaran_accepted_count' => (int) ($lamaranAcceptedCounts[$lowongan->id] ?? 0),
                    'is_bookmarked' => in_array($lowongan->id, $bookmarkedIds, true),
                ];
            })
            ->values()
            ->all();
    }

    /**
     * Mengambil daftar pengumuman aktif berdasarkan peran dan rentang tanggal tayang.
     */
    public function getActiveAnnouncementsForRole(string $role): array
    {
        $today = Carbon::today()->toDateString();

        return Pengumuman::query()
            ->where('status', 'Aktif')
            ->whereIn('target', ['Semua', $role])
            ->whereDate('tanggal_mulai', '<=', $today)
            ->whereDate('tanggal_selesai', '>=', $today)
            ->latest('tanggal_mulai')
            ->get()
            ->map(fn (Pengumuman $p) => [
                'id' => $p->id,
                'judul' => $p->judul,
                'isi' => $p->isi,
                'banner_path' => $p->banner_path,
                'target' => $p->target,
                'tanggal_mulai' => $p->tanggal_mulai?->locale('id')->translatedFormat('d M Y'),
                'tanggal_selesai' => $p->tanggal_selesai?->locale('id')->translatedFormat('d M Y'),
            ])
            ->toArray();
    }

    protected function resolveTingkatFallback(int $totalBulan): string
    {
        $tingkat = $this->configurationService
            ->daftarTingkat()
            ->first(fn (TingkatPengalaman $item): bool => $totalBulan >= $item->rentang_bulan_min
                && ($item->rentang_bulan_max === null || $totalBulan <= $item->rentang_bulan_max));

        return $tingkat?->nama ?? 'Belum Ditetapkan';
    }

    /**
     * Mengumpulkan metrik langsung untuk Dashboard Admin, membaca tabel lintas modul secara aman.
     *
     * @return array<string, mixed>
     */
    protected function getAdminSummary(): array
    {
        $totalUsers = User::count();
        $totalFreelancer = User::where('role', Role::FREELANCER)->count();
        $totalKlien = User::where('role', Role::KLIEN)->count();
        $pendaftar30Hari = User::where('created_at', '>=', Carbon::now()->subDays(30))->count();

        $verifikasiPending = 0;
        $verifikasiAkademik = 0;
        $verifikasiProfesional = 0;
        $verifikasiHariIni = 0;
        $antreanVerifikasi = [];

        if (Schema::hasTable('pengajuan_verifikasi')) {
            $verifikasiPending = PengajuanVerifikasi::where('status', StatusPengajuan::PENDING->value)->count();
            $verifikasiAkademik = PengajuanVerifikasi::where('status', StatusPengajuan::PENDING->value)
                ->where('jalur', 'akademik')
                ->count();
            $verifikasiProfesional = PengajuanVerifikasi::where('status', StatusPengajuan::PENDING->value)
                ->where('jalur', 'profesional')
                ->count();
            $verifikasiHariIni = PengajuanVerifikasi::whereDate('created_at', Carbon::today())->count();

            $antreanVerifikasi = PengajuanVerifikasi::query()
                ->with(['freelancerProfile.user:id,name', 'freelancerProfile.tingkatPengalaman:id,nama'])
                ->withCount('dokumen')
                ->where('status', StatusPengajuan::PENDING->value)
                ->orderBy('created_at')
                ->limit(5)
                ->get()
                ->map(fn (PengajuanVerifikasi $item): array => [
                    'id' => $item->id,
                    'nama' => $item->freelancerProfile?->user?->name ?? 'Freelancer',
                    'tingkat' => $item->freelancerProfile?->tingkatPengalaman?->nama
                        ?? $this->resolveTingkatFallback((int) ($item->freelancerProfile?->total_bulan_pengalaman ?? 0)),
                    'jalur' => $item->jalur?->value ?? (string) $item->jalur,
                    'dokumen_count' => (int) ($item->dokumen_count ?? 0),
                    'waktu_masuk' => $item->created_at?->timezone('Asia/Jakarta')->locale('id')->translatedFormat('d M Y, H:i').' WIB',
                ])
                ->all();
        }

        $proyekBerjalanCount = Proyek::where('status', StatusProyek::BERJALAN->value)->count();

        $escrowPerputaranTotal = 0.0;
        if (Schema::hasTable('invoice')) {
            $escrowPerputaranTotal = (float) DB::table('invoice')
                ->whereIn('status', ['Dana Ditahan', 'Dilepas'])
                ->sum('total');
        }

        $kendalaTerbukaCount = 0;
        $kendalaTerbaru = null;
        if (Schema::hasTable('laporan_kendala')) {
            $kendalaTerbukaCount = (int) DB::table('laporan_kendala')
                ->whereIn('status', ['Dilaporkan', 'Diproses'])
                ->count();

            $terbaru = DB::table('laporan_kendala')
                ->whereIn('status', ['Dilaporkan', 'Diproses'])
                ->orderByDesc('created_at')
                ->first();

            if ($terbaru !== null) {
                $kendalaTerbaru = [
                    'id' => (int) $terbaru->id,
                    'kategori' => (string) ($terbaru->kategori ?? 'Kendala Proyek'),
                    'deskripsi' => (string) ($terbaru->deskripsi ?? ''),
                    'status' => (string) ($terbaru->status ?? 'Dilaporkan'),
                ];
            }
        }

        $retensiDokumenHari = null;
        $batasSetoranJam = null;
        try {
            $params = $this->configurationService->bacaBanyak([
                'retensi_dokumen_hari',
                'batas_setoran_escrow_hari',
            ]);
            $retensiDokumenHari = (int) $params['retensi_dokumen_hari'];
            $batasSetoranJam = ((int) $params['batas_setoran_escrow_hari']) * 24;
        } catch (ValidationException) {
            // Parameter konfigurasi belum di-seed pada DB uji minimal.
        }

        $auditTerakhir = null;
        if (Schema::hasTable('log_aktivitas')) {
            $log = LogAktivitas::with('user:id,name')->latest('created_at')->first();
            if ($log !== null) {
                $auditTerakhir = [
                    'aksi' => $log->aksi,
                    'aktor' => $log->user?->name ?? 'Sistem',
                    'waktu' => $log->created_at?->locale('id')->diffForHumans() ?? 'Baru saja',
                ];
            }
        }

        return [
            'total_users' => $totalUsers,
            'total_freelancer' => $totalFreelancer,
            'total_klien' => $totalKlien,
            'pendaftar_30_hari_count' => $pendaftar30Hari,
            'verifikasi_pending_count' => $verifikasiPending,
            'verifikasi_akademik_count' => $verifikasiAkademik,
            'verifikasi_profesional_count' => $verifikasiProfesional,
            'verifikasi_hari_ini_count' => $verifikasiHariIni,
            'antrean_verifikasi' => $antreanVerifikasi,
            'proyek_berjalan_count' => $proyekBerjalanCount,
            'escrow_perputaran_total' => $escrowPerputaranTotal,
            'kendala_terbuka_count' => $kendalaTerbukaCount,
            'kendala_terbaru' => $kendalaTerbaru,
            'retensi_dokumen_hari' => $retensiDokumenHari,
            'batas_setoran_escrow_jam' => $batasSetoranJam,
            'audit_terakhir' => $auditTerakhir,
        ];
    }
}
