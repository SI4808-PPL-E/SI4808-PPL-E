<?php

declare(strict_types=1);

namespace App\Modules\Profil\Services;

use App\Modules\Lowongan\Enums\StatusLowongan;
use App\Modules\Lowongan\Models\Lowongan;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Ulasan\Models\Ulasan;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class KlienProfileService
{
    /**
     * Mengambil data profil publik Klien beserta statistik, lowongan aktif, proyek selesai, dan ulasan.
     *
     * @return array<string, mixed>
     */
    public function getPublicProfile(KlienProfile $klienProfile): array
    {
        $klienProfile->loadMissing('user:id,name,created_at,status');

        $klienId = (int) $klienProfile->id;
        $klienUserId = (int) $klienProfile->user_id;

        $statsRow = DB::selectOne(
            'SELECT
                (SELECT COUNT(*) FROM lowongan WHERE klien_profile_id = ? AND deleted_at IS NULL) AS total_lowongan,
                (SELECT COUNT(*) FROM lowongan WHERE klien_profile_id = ? AND status = ? AND deleted_at IS NULL) AS lowongan_aktif_count,
                (SELECT COUNT(*) FROM proyek WHERE klien_profile_id = ? AND status = ?) AS proyek_berjalan_count,
                (SELECT COUNT(*) FROM proyek WHERE klien_profile_id = ? AND status = ?) AS proyek_selesai_count,
                (SELECT COALESCE(SUM(harga_disepakati), 0) FROM proyek WHERE klien_profile_id = ? AND status IN (?, ?)) AS total_nilai_proyek,
                (SELECT AVG(rating) FROM ulasan WHERE penerima_id = ? AND deleted_at IS NULL) AS rating_avg,
                (SELECT COUNT(*) FROM ulasan WHERE penerima_id = ? AND deleted_at IS NULL) AS rating_count',
            [
                $klienId,
                $klienId,
                StatusLowongan::AKTIF->value,
                $klienId,
                StatusProyek::BERJALAN->value,
                $klienId,
                StatusProyek::SELESAI->value,
                $klienId,
                StatusProyek::BERJALAN->value,
                StatusProyek::SELESAI->value,
                $klienUserId,
                $klienUserId,
            ]
        );

        $lowonganAktifCollection = Lowongan::query()
            ->where('klien_profile_id', $klienId)
            ->where('status', StatusLowongan::AKTIF->value)
            ->with('kategori:id,nama')
            ->latest('waktu_terbit')
            ->limit(12)
            ->get();

        $lowonganIds = $lowonganAktifCollection->pluck('id')->all();
        $pelamarCounts = [];
        if (! empty($lowonganIds)) {
            $pelamarCounts = DB::table('lamaran')
                ->whereIn('lowongan_id', $lowonganIds)
                ->selectRaw('lowongan_id, COUNT(*) AS total')
                ->groupBy('lowongan_id')
                ->pluck('total', 'lowongan_id')
                ->map(fn ($v) => (int) $v)
                ->all();
        }

        $lowonganAktif = $lowonganAktifCollection
            ->map(function (Lowongan $lowongan) use ($pelamarCounts): array {
                $terbit = $lowongan->waktu_terbit ?? $lowongan->created_at;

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
                    'pelamar_count' => $pelamarCounts[$lowongan->id] ?? 0,
                ];
            })
            ->values()
            ->all();

        $proyekSelesai = DB::table('proyek')
            ->leftJoin('lamaran', 'lamaran.id', '=', 'proyek.lamaran_id')
            ->leftJoin('lowongan', 'lowongan.id', '=', 'lamaran.lowongan_id')
            ->leftJoin('freelancer_profiles', 'freelancer_profiles.id', '=', 'proyek.freelancer_profile_id')
            ->leftJoin('users', 'users.id', '=', 'freelancer_profiles.user_id')
            ->where('proyek.klien_profile_id', $klienId)
            ->where('proyek.status', StatusProyek::SELESAI->value)
            ->orderByDesc('proyek.tgl_selesai')
            ->limit(6)
            ->get([
                'proyek.id',
                'proyek.harga_disepakati',
                'proyek.tgl_selesai',
                'lowongan.judul AS judul_lowongan',
                'users.id AS freelancer_user_id',
                'users.name AS freelancer_nama',
            ])
            ->map(fn ($row): array => [
                'id' => (int) $row->id,
                'judul' => $row->judul_lowongan ?: "Proyek #{$row->id}",
                'harga_disepakati' => (float) ($row->harga_disepakati ?? 0),
                'tgl_selesai' => $row->tgl_selesai
                    ? Carbon::parse($row->tgl_selesai)->locale('id')->translatedFormat('d M Y')
                    : null,
                'freelancer_user_id' => $row->freelancer_user_id ? (int) $row->freelancer_user_id : null,
                'freelancer_nama' => $row->freelancer_nama ?: 'Freelancer JobMate',
            ])
            ->values()
            ->all();

        $ulasan = Ulasan::query()
            ->where('penerima_id', $klienUserId)
            ->with(['pemberi:id,name', 'proyek:id,lamaran_id'])
            ->latest()
            ->limit(12)
            ->get()
            ->map(fn (Ulasan $item): array => [
                'id' => $item->id,
                'rating' => (int) $item->rating,
                'komentar' => $item->komentar,
                'pemberi_id' => $item->pemberi?->id,
                'pemberi_nama' => $item->pemberi?->name ?? 'Freelancer JobMate',
                'tanggal' => $item->created_at?->locale('id')->translatedFormat('d M Y') ?? '',
            ])
            ->values()
            ->all();

        return [
            'klien' => [
                'id' => $klienId,
                'user_id' => $klienUserId,
                'nama_organisasi' => $klienProfile->nama_organisasi ?: ($klienProfile->user?->name ?? 'Klien JobMate'),
                'jenis' => $klienProfile->jenis ?: 'UMKM',
                'alamat' => $klienProfile->alamat ?: 'Indonesia',
                'nama_kontak' => $klienProfile->user?->name ?? 'Klien JobMate',
                'bergabung_sejak' => $klienProfile->user?->created_at?->locale('id')->translatedFormat('M Y') ?? '',
            ],
            'stats' => [
                'total_lowongan' => (int) ($statsRow->total_lowongan ?? 0),
                'lowongan_aktif_count' => (int) ($statsRow->lowongan_aktif_count ?? 0),
                'proyek_berjalan_count' => (int) ($statsRow->proyek_berjalan_count ?? 0),
                'proyek_selesai_count' => (int) ($statsRow->proyek_selesai_count ?? 0),
                'total_nilai_proyek' => (float) ($statsRow->total_nilai_proyek ?? 0),
                'rating_avg' => $statsRow->rating_avg !== null ? round((float) $statsRow->rating_avg, 1) : null,
                'rating_count' => (int) ($statsRow->rating_count ?? 0),
            ],
            'lowongan_aktif' => $lowonganAktif,
            'proyek_selesai' => $proyekSelesai,
            'ulasan' => $ulasan,
        ];
    }
}
