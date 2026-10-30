<?php

declare(strict_types=1);

namespace App\Modules\Profil\Services;

use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\PengalamanKerja;
use App\Modules\Shared\Services\LogAktivitasService;
use Carbon\Carbon;

class PengalamanKerjaService
{
    public function __construct(
        protected LogAktivitasService $logAktivitasService
    ) {}

    /**
     * Menghitung total pengalaman kerja dalam bulan dengan menggabungkan periode tumpang tindih (interval merging).
     */
    public function calculateTotalMonths(FreelancerProfile $profile): int
    {
        $experiences = $profile->pengalamanKerja()->get();

        if ($experiences->isEmpty()) {
            return 0;
        }

        $intervals = [];
        foreach ($experiences as $exp) {
            $start = Carbon::parse($exp->tanggal_mulai)->startOfMonth();
            $end = $exp->tanggal_selesai
                ? Carbon::parse($exp->tanggal_selesai)->endOfMonth()
                : Carbon::now()->endOfMonth();

            if ($end->lt($start)) {
                continue;
            }

            $intervals[] = [
                'start' => $start,
                'end' => $end,
            ];
        }

        if (empty($intervals)) {
            return 0;
        }

        usort($intervals, fn ($a, $b) => $a['start'] <=> $b['start']);

        $merged = [];
        foreach ($intervals as $interval) {
            if (empty($merged)) {
                $merged[] = $interval;

                continue;
            }

            $lastIdx = count($merged) - 1;
            // Jika interval berikutnya beririsan atau bersambung langsung
            if ($interval['start']->lte($merged[$lastIdx]['end']->copy()->addDay())) {
                if ($interval['end']->gt($merged[$lastIdx]['end'])) {
                    $merged[$lastIdx]['end'] = $interval['end'];
                }
            } else {
                $merged[] = $interval;
            }
        }

        $totalMonths = 0;
        foreach ($merged as $interval) {
            $months = ($interval['end']->year - $interval['start']->year) * 12
                + ($interval['end']->month - $interval['start']->month) + 1;
            $totalMonths += max(0, $months);
        }

        return max(0, $totalMonths);
    }

    /**
     * Menghitung ulang dan memperbarui total_bulan_pengalaman pada profil freelancer.
     */
    public function recalculateTotalMonths(FreelancerProfile $profile): int
    {
        $total = $this->calculateTotalMonths($profile);
        $profile->total_bulan_pengalaman = $total;
        $profile->save();

        return $total;
    }

    public function create(FreelancerProfile $profile, array $data): PengalamanKerja
    {
        $pengalaman = $profile->pengalamanKerja()->create([
            'posisi' => $data['posisi'],
            'instansi' => $data['instansi'],
            'tanggal_mulai' => $data['tanggal_mulai'],
            'tanggal_selesai' => ! empty($data['tanggal_selesai']) ? $data['tanggal_selesai'] : null,
        ]);

        $this->recalculateTotalMonths($profile);

        $this->logAktivitasService->catat(
            userId: $profile->user_id,
            aksi: 'TAMBAH_PENGALAMAN_KERJA',
            entitas: $pengalaman,
            dataLama: null,
            dataBaru: $pengalaman->toArray()
        );

        return $pengalaman;
    }

    public function update(PengalamanKerja $pengalaman, array $data): PengalamanKerja
    {
        $dataLama = $pengalaman->toArray();
        $profile = $pengalaman->freelancerProfile;

        $pengalaman->update([
            'posisi' => $data['posisi'],
            'instansi' => $data['instansi'],
            'tanggal_mulai' => $data['tanggal_mulai'],
            'tanggal_selesai' => ! empty($data['tanggal_selesai']) ? $data['tanggal_selesai'] : null,
        ]);

        if ($profile) {
            $this->recalculateTotalMonths($profile);
        }

        $this->logAktivitasService->catat(
            userId: $profile?->user_id,
            aksi: 'UPDATE_PENGALAMAN_KERJA',
            entitas: $pengalaman,
            dataLama: $dataLama,
            dataBaru: $pengalaman->toArray()
        );

        return $pengalaman;
    }

    public function delete(PengalamanKerja $pengalaman): void
    {
        $dataLama = $pengalaman->toArray();
        $profile = $pengalaman->freelancerProfile;
        $userId = $profile?->user_id;

        $pengalaman->delete();

        if ($profile) {
            $this->recalculateTotalMonths($profile);
        }

        if ($userId) {
            $this->logAktivitasService->catat(
                userId: $userId,
                aksi: 'HAPUS_PENGALAMAN_KERJA',
                entitas: $pengalaman,
                dataLama: $dataLama,
                dataBaru: null
            );
        }
    }
}
