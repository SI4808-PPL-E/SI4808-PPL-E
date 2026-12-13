<?php

declare(strict_types=1);

namespace App\Modules\Kendala\Policies;

use App\Models\User;
use App\Modules\Kendala\Models\LaporanKendala;
use App\Modules\Kendala\Services\LaporanKendalaService;

/**
 * Hak akses laporan kendala (PBI-M6-05). Ditemukan otomatis oleh Laravel.
 * Pemeriksaan status (proyek Berjalan, laporan aktif) berada di LaporanKendalaService.
 */
class LaporanKendalaPolicy
{
    public function __construct(
        protected LaporanKendalaService $laporanKendalaService
    ) {}

    /**
     * Daftar laporan milik sendiri (Klien) atau pada proyek yang dikerjakan (Freelancer).
     */
    public function viewAny(User $user): bool
    {
        return $user->isKlien() || $user->isFreelancer();
    }

    /**
     * Rincian laporan: Klien pelapor dan Freelancer proyek yang dilaporkan.
     */
    public function view(User $user, LaporanKendala $laporan): bool
    {
        return $this->laporanKendalaService->adalahPelapor($user, $laporan)
            || $this->laporanKendalaService->adalahFreelancerProyek($user, $laporan);
    }

    /**
     * Membuat laporan hanya Klien berprofil (UC-31). Kepemilikan proyek diperiksa service.
     */
    public function create(User $user): bool
    {
        return $user->isKlien() && $user->klienProfile !== null;
    }

    /**
     * Antrean, tinjauan, proses, dan keputusan laporan hanya Admin (UC-32). Termasuk membaca
     * bukti kerja dan diskusi proyek laporan (read-only) serta mengunduh bukti, untuk laporan
     * Dilaporkan, Diproses, maupun Selesai. Cakupan proyek dijaga LaporanKendalaService.
     */
    public function kelola(User $user): bool
    {
        return $user->isAdmin();
    }
}
