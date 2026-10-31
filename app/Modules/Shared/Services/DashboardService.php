<?php

declare(strict_types=1);

namespace App\Modules\Shared\Services;

use App\Models\User;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\Pengumuman;
use Carbon\Carbon;
use Illuminate\Support\Facades\Schema;

class DashboardService
{
    /**
     * Mengambil data agregat dan pengumuman untuk tampilan dashboard sesuai role pengguna.
     */
    public function getDashboardData(User $user): array
    {
        $role = $user->role instanceof Role ? $user->role->value : (string) $user->role;
        $summary = [];

        if ($user->isFreelancer()) {
            $profile = $user->freelancerProfile;
            $summary = [
                'status_verifikasi' => $profile?->status_verifikasi ?? 'Belum Terverifikasi',
                'total_bulan_pengalaman' => $profile?->total_bulan_pengalaman ?? 0,
                'tingkat_pengalaman' => $profile?->tingkatPengalaman?->nama ?? $this->resolveTingkatFallback($profile?->total_bulan_pengalaman ?? 0),
                'pendidikan_count' => $profile ? $profile->riwayatPendidikan()->count() : 0,
                'pengalaman_count' => $profile ? $profile->pengalamanKerja()->count() : 0,
                'portofolio_count' => $profile ? $profile->portofolio()->count() : 0,
            ];
        } elseif ($user->isKlien()) {
            $profile = $user->klienProfile;
            $summary = [
                'nama_organisasi' => $profile?->nama_organisasi ?? '-',
                'jenis_organisasi' => $profile?->jenis ?? '-',
                'alamat' => $profile?->alamat ?? '-',
            ];
        } elseif ($user->isAdmin()) {
            $summary = [
                'total_users' => User::count(),
                'total_freelancer' => User::where('role', Role::FREELANCER)->count(),
                'total_klien' => User::where('role', Role::KLIEN)->count(),
            ];
        }

        $pengumuman = $this->getActiveAnnouncementsForRole($role);

        return [
            'role' => $role,
            'summary' => $summary,
            'pengumuman' => $pengumuman,
        ];
    }

    /**
     * Mengambil daftar pengumuman aktif berdasarkan peran dan rentang tanggal tayang.
     */
    public function getActiveAnnouncementsForRole(string $role): array
    {
        if (! Schema::hasTable('pengumuman')) {
            return [];
        }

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
                'tanggal_mulai' => $p->tanggal_mulai?->format('d M Y'),
                'tanggal_selesai' => $p->tanggal_selesai?->format('d M Y'),
            ])
            ->toArray();
    }

    protected function resolveTingkatFallback(int $totalBulan): string
    {
        if ($totalBulan < 12) {
            return 'Pemula';
        }
        if ($totalBulan < 36) {
            return 'Menengah';
        }

        return 'Lanjutan';
    }
}
