<?php

declare(strict_types=1);

namespace App\Modules\Profil\Services;

use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\RiwayatPendidikan;
use App\Modules\Shared\Services\LogAktivitasService;

class RiwayatPendidikanService
{
    public function __construct(
        protected LogAktivitasService $logAktivitasService
    ) {}

    public function create(FreelancerProfile $profile, array $data): RiwayatPendidikan
    {
        $pendidikan = $profile->riwayatPendidikan()->create([
            'institusi' => $data['institusi'],
            'jurusan' => $data['jurusan'],
            'tahun_lulus' => (int) $data['tahun_lulus'],
            'jenis' => $data['jenis'] ?? 'Formal',
        ]);

        $this->logAktivitasService->catat(
            userId: $profile->user_id,
            aksi: 'TAMBAH_RIWAYAT_PENDIDIKAN',
            entitas: $pendidikan,
            dataLama: null,
            dataBaru: $pendidikan->toArray()
        );

        return $pendidikan;
    }

    public function update(RiwayatPendidikan $pendidikan, array $data): RiwayatPendidikan
    {
        $dataLama = $pendidikan->toArray();

        $pendidikan->update([
            'institusi' => $data['institusi'],
            'jurusan' => $data['jurusan'],
            'tahun_lulus' => (int) $data['tahun_lulus'],
            'jenis' => $data['jenis'] ?? $pendidikan->jenis,
        ]);

        $this->logAktivitasService->catat(
            userId: $pendidikan->freelancerProfile?->user_id,
            aksi: 'UPDATE_RIWAYAT_PENDIDIKAN',
            entitas: $pendidikan,
            dataLama: $dataLama,
            dataBaru: $pendidikan->toArray()
        );

        return $pendidikan;
    }

    public function delete(RiwayatPendidikan $pendidikan): void
    {
        $dataLama = $pendidikan->toArray();
        $userId = $pendidikan->freelancerProfile?->user_id;

        $pendidikan->delete();

        if ($userId) {
            $this->logAktivitasService->catat(
                userId: $userId,
                aksi: 'HAPUS_RIWAYAT_PENDIDIKAN',
                entitas: $pendidikan,
                dataLama: $dataLama,
                dataBaru: null
            );
        }
    }
}
