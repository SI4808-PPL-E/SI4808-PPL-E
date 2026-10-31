<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Services;

use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ProyekService
{
    public function __construct(
        protected LogAktivitasService $logAktivitasService
    ) {}

    /**
     * Membentuk proyek dari lamaran tanpa bergantung pada model Modul 4.
     *
     * @throws ValidationException
     */
    public function bentukDariLamaran(
        int $lamaranId,
        int $klienProfileId,
        int $freelancerProfileId,
        string $hargaDisepakati
    ): Proyek {
        return DB::transaction(function () use (
            $lamaranId,
            $klienProfileId,
            $freelancerProfileId,
            $hargaDisepakati
        ): Proyek {
            $proyek = Proyek::create([
                'lamaran_id' => $lamaranId,
                'klien_profile_id' => $klienProfileId,
                'freelancer_profile_id' => $freelancerProfileId,
                'status' => StatusProyek::MENUNGGU_PENDANAAN,
                'harga_disepakati' => $hargaDisepakati,
            ]);

            $this->catatTransisi($proyek, null, StatusProyek::MENUNGGU_PENDANAAN);

            return $proyek;
        });
    }

    /**
     * Menjalankan proyek setelah dana escrow diamankan.
     *
     * @throws ValidationException
     */
    public function aktifkan(Proyek $proyek): Proyek
    {
        return DB::transaction(function () use ($proyek): Proyek {
            $terkunci = $this->kunciProyek($proyek);
            $this->pastikanStatus($terkunci, StatusProyek::MENUNGGU_PENDANAAN, StatusProyek::BERJALAN);

            $statusLama = $terkunci->status;
            $terkunci->update([
                'status' => StatusProyek::BERJALAN,
                'tgl_mulai' => now(),
            ]);
            $this->catatTransisi($terkunci, $statusLama, StatusProyek::BERJALAN);

            return $terkunci->fresh();
        });
    }

    /**
     * Membatalkan proyek yang belum didanai.
     *
     * @throws ValidationException
     */
    public function batalkan(Proyek $proyek, string $alasan): Proyek
    {
        return DB::transaction(function () use ($proyek, $alasan): Proyek {
            $terkunci = $this->kunciProyek($proyek);
            $this->pastikanStatus($terkunci, StatusProyek::MENUNGGU_PENDANAAN, StatusProyek::DIBATALKAN);

            $statusLama = $terkunci->status;
            $terkunci->update([
                'status' => StatusProyek::DIBATALKAN,
                'dibatalkan_at' => now(),
                'alasan_batal' => $alasan,
            ]);
            $this->catatTransisi($terkunci, $statusLama, StatusProyek::DIBATALKAN);

            return $terkunci->fresh();
        });
    }

    /**
     * Menghentikan proyek yang sedang berjalan.
     *
     * @throws ValidationException
     */
    public function hentikan(Proyek $proyek): Proyek
    {
        return DB::transaction(function () use ($proyek): Proyek {
            $terkunci = $this->kunciProyek($proyek);
            $this->pastikanStatus($terkunci, StatusProyek::BERJALAN, StatusProyek::DIHENTIKAN);

            $statusLama = $terkunci->status;
            $terkunci->update(['status' => StatusProyek::DIHENTIKAN]);
            $this->catatTransisi($terkunci, $statusLama, StatusProyek::DIHENTIKAN);

            return $terkunci->fresh();
        });
    }

    private function kunciProyek(Proyek $proyek): Proyek
    {
        return Proyek::query()
            ->whereKey($proyek->getKey())
            ->lockForUpdate()
            ->firstOrFail();
    }

    private function pastikanStatus(
        Proyek $proyek,
        StatusProyek $statusYangDiharapkan,
        StatusProyek $statusTujuan
    ): void {
        if ($proyek->status === $statusYangDiharapkan) {
            return;
        }

        throw ValidationException::withMessages([
            'status' => sprintf(
                'Transisi status %s ke %s tidak diizinkan.',
                $proyek->status?->value ?? 'kosong',
                $statusTujuan->value
            ),
        ]);
    }

    private function catatTransisi(
        Proyek $proyek,
        ?StatusProyek $statusLama,
        StatusProyek $statusBaru
    ): void {
        $this->logAktivitasService->catat(
            userId: null,
            aksi: 'TRANSISI_STATUS_PROYEK',
            entitas: $proyek,
            dataLama: ['status' => $statusLama?->value],
            dataBaru: ['status' => $statusBaru->value],
        );
    }
}
