<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Services;

use App\Modules\Konfigurasi\Services\ConfigurationService;
use App\Modules\Lamaran\Enums\StatusLamaran;
use App\Modules\Lamaran\Models\Lamaran;
use App\Modules\Proyek\Services\ProyekService;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class KonfirmasiLamaranService
{
    public function __construct(
        private readonly ConfigurationService $configurationService,
        private readonly LogAktivitasService $logAktivitasService,
        private readonly ProyekService $proyekService,
        private readonly PenerbitanTagihanGateway $penerbitanTagihanGateway
    ) {}

    public function konfirmasi(Lamaran $lamaran, int $userId): bool
    {
        return DB::transaction(function () use ($lamaran, $userId): bool {
            $terkunci = $this->kunciLamaran($lamaran);

            if (! $this->menungguRespons($terkunci)) {
                throw ValidationException::withMessages([
                    'lamaran' => 'Lamaran ini tidak sedang menunggu konfirmasi.',
                ]);
            }

            $hariBatas = $this->batasKonfirmasiHari();
            if ($this->sudahKedaluwarsa($terkunci, $hariBatas)) {
                $this->tutupKarenaKedaluwarsa($terkunci, $userId);

                return false;
            }

            $lowongan = DB::table('lowongan')
                ->where('id', $terkunci->lowongan_id)
                ->whereNull('deleted_at')
                ->lockForUpdate()
                ->first(['mode', 'klien_profile_id', 'status']);

            if ($lowongan === null || $lowongan->status !== 'aktif') {
                throw ValidationException::withMessages([
                    'lamaran' => 'Lowongan sudah tidak aktif. Konfirmasi penerimaan tidak dapat diproses.',
                ]);
            }

            $sudahAdaProyek = DB::table('proyek')
                ->join('lamaran', 'lamaran.id', '=', 'proyek.lamaran_id')
                ->where('lamaran.lowongan_id', $terkunci->lowongan_id)
                ->where('proyek.status', '!=', 'Dibatalkan')
                ->exists();

            if ($sudahAdaProyek) {
                throw ValidationException::withMessages([
                    'lamaran' => 'Lowongan ini sudah memiliki proyek dari kandidat lain. Satu lowongan hanya untuk satu Freelancer.',
                ]);
            }

            if ($lowongan?->mode === 'Freelance') {
                $proyek = $this->proyekService->bentukDariLamaran(
                    (int) $terkunci->getKey(),
                    (int) $lowongan->klien_profile_id,
                    (int) $terkunci->freelancer_profile_id,
                    (string) $terkunci->penawaran_harga
                );
                $this->penerbitanTagihanGateway->terbitkanUntukProyek(
                    (int) $proyek->getKey(),
                    $userId
                );

                $aksi = 'KONFIRMASI_LAMARAN_FREELANCE';
            } elseif ($lowongan?->mode === 'Karier') {
                $aksi = 'KONFIRMASI_LAMARAN_KARIER';
            } else {
                throw ValidationException::withMessages([
                    'lamaran' => 'Mode lowongan tidak valid untuk konfirmasi.',
                ]);
            }

            $waktuLama = $terkunci->waktu_konfirmasi?->toISOString();
            $terkunci->update(['waktu_konfirmasi' => now()]);
            $this->logAktivitasService->catat(
                userId: $userId,
                aksi: $aksi,
                entitas: $terkunci,
                dataLama: ['waktu_konfirmasi' => $waktuLama],
                dataBaru: ['waktu_konfirmasi' => $terkunci->waktu_konfirmasi?->toISOString()]
            );

            return true;
        });
    }

    public function tolak(Lamaran $lamaran, int $userId): bool
    {
        return DB::transaction(function () use ($lamaran, $userId): bool {
            $terkunci = $this->kunciLamaran($lamaran);

            if (! $this->menungguRespons($terkunci)) {
                throw ValidationException::withMessages([
                    'lamaran' => 'Lamaran ini tidak sedang menunggu konfirmasi.',
                ]);
            }

            $hariBatas = $this->batasKonfirmasiHari();
            if ($this->sudahKedaluwarsa($terkunci, $hariBatas)) {
                $this->tutupKarenaKedaluwarsa($terkunci, $userId);

                return false;
            }

            $terkunci->update(['status' => StatusLamaran::DITUTUP]);
            $this->logAktivitasService->catat(
                userId: $userId,
                aksi: 'TOLAK_KONFIRMASI_LAMARAN',
                entitas: $terkunci,
                dataLama: ['status' => StatusLamaran::ACCEPTED->value],
                dataBaru: ['status' => StatusLamaran::DITUTUP->value]
            );

            return true;
        });
    }

    public function prosesKedaluwarsa(): int
    {
        $hariBatas = $this->batasKonfirmasiHari();
        $batasWaktu = now()->subDays($hariBatas);
        $jumlahDitutup = 0;

        Lamaran::query()
            ->where('status', StatusLamaran::ACCEPTED)
            ->whereNotNull('waktu_diterima')
            ->whereNull('waktu_konfirmasi')
            ->where('waktu_diterima', '<=', $batasWaktu)
            ->orderBy('id')
            ->chunkById(100, function ($lamarans) use (&$jumlahDitutup, $hariBatas): void {
                foreach ($lamarans as $lamaran) {
                    $ditutup = DB::transaction(function () use ($lamaran, $hariBatas): bool {
                        $terkunci = $this->kunciLamaran($lamaran);

                        if (! $this->menungguRespons($terkunci) || ! $this->sudahKedaluwarsa($terkunci, $hariBatas)) {
                            return false;
                        }

                        $this->tutupKarenaKedaluwarsa($terkunci, null);

                        return true;
                    });

                    $jumlahDitutup += (int) $ditutup;
                }
            });

        return $jumlahDitutup;
    }

    private function kunciLamaran(Lamaran $lamaran): Lamaran
    {
        return Lamaran::query()
            ->whereKey($lamaran->getKey())
            ->lockForUpdate()
            ->firstOrFail();
    }

    private function menungguRespons(Lamaran $lamaran): bool
    {
        return $lamaran->status === StatusLamaran::ACCEPTED
            && $lamaran->waktu_diterima !== null
            && $lamaran->waktu_konfirmasi === null;
    }

    private function batasKonfirmasiHari(): int
    {
        $hari = $this->configurationService->baca('batas_konfirmasi_lamaran_hari');
        $jumlahHari = (int) $hari;

        if ($jumlahHari < 1) {
            throw ValidationException::withMessages([
                'batas_konfirmasi_lamaran_hari' => 'Batas konfirmasi lamaran harus berupa bilangan hari minimal 1.',
            ]);
        }

        return $jumlahHari;
    }

    private function sudahKedaluwarsa(Lamaran $lamaran, int $hariBatas): bool
    {
        return $lamaran->waktu_diterima !== null
            && $lamaran->waktu_diterima->copy()->addDays($hariBatas)->lessThanOrEqualTo(now());
    }

    private function tutupKarenaKedaluwarsa(Lamaran $lamaran, ?int $userId): void
    {
        $lamaran->update(['status' => StatusLamaran::DITUTUP]);
        $this->logAktivitasService->catat(
            userId: $userId,
            aksi: 'TUTUP_KONFIRMASI_LAMARAN_KEDALUWARSA',
            entitas: $lamaran,
            dataLama: ['status' => StatusLamaran::ACCEPTED->value],
            dataBaru: ['status' => StatusLamaran::DITUTUP->value]
        );
    }
}
