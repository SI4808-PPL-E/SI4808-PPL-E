<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Services;

use App\Modules\Konfigurasi\Services\ConfigurationService;
use App\Modules\Lamaran\Enums\StatusLamaran;
use App\Modules\Lamaran\Models\Lamaran;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Shared\Services\LogAktivitasService;
use Carbon\Carbon;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class LamaranService
{
    private const STATUS_LOWONGAN_AKTIF = 'aktif'; // Nilai status dari Modul 3: StatusLowongan::AKTIF.

    // TODO M2-02: replace after Modul 2 confirms the canonical verification status.
    private const STATUS_VERIFIKASI_DITERIMA = ['Approved', 'Verified', 'Terverifikasi'];

    public function __construct(
        protected LogAktivitasService $logAktivitasService,
        private ConfigurationService $configurationService,
    ) {}

    /**
     * @param  array{lowongan_id: int|string, proposal: string, penawaran_harga: int|float|string, estimasi_hari: int|string}  $data
     *
     * @throws ValidationException
     */
    public function kirim(?FreelancerProfile $profile, int $userId, array $data): Lamaran
    {
        try {
            return DB::transaction(function () use ($profile, $userId, $data) {
                if ($profile === null) {
                    throw ValidationException::withMessages([
                        'freelancer_profile' => 'Profil Freelancer tidak ditemukan. Lengkapi profil sebelum mengirim lamaran.',
                    ]);
                }

                /** @var FreelancerProfile|null $lockedProfile */
                $lockedProfile = FreelancerProfile::with('tingkatPengalaman')
                    ->whereKey($profile->getKey())
                    ->lockForUpdate()
                    ->first();

                if ($lockedProfile === null) {
                    throw ValidationException::withMessages([
                        'freelancer_profile' => 'Profil Freelancer tidak ditemukan. Lengkapi profil sebelum mengirim lamaran.',
                    ]);
                }

                if (! in_array($lockedProfile->status_verifikasi, self::STATUS_VERIFIKASI_DITERIMA, true)) {
                    // TODO: link this guidance to the verification route owned by Modul 2.
                    throw ValidationException::withMessages([
                        'status_verifikasi' => 'Akun Freelancer belum terverifikasi. Selesaikan verifikasi akun pada menu verifikasi sebelum mengirim lamaran.',
                    ]);
                }

                $quota = $this->kuotaHarian($lockedProfile);
                $jumlahHariIni = $this->jumlahLamaranHariIni($lockedProfile);

                if ($jumlahHariIni >= $quota) {
                    throw ValidationException::withMessages([
                        'kuota' => "Kuota lamaran harian Anda telah habis ({$quota} lamaran).",
                    ]);
                }

                $sudahMelamar = Lamaran::query()
                    ->where('lowongan_id', $data['lowongan_id'])
                    ->where('freelancer_profile_id', $lockedProfile->getKey())
                    ->where('status', '!=', StatusLamaran::DITARIK->value)
                    ->exists();

                if ($sudahMelamar) {
                    throw ValidationException::withMessages([
                        'lowongan_id' => 'Anda masih memiliki lamaran aktif untuk lowongan ini.',
                    ]);
                }

                if ($this->statusLowongan((int) $data['lowongan_id']) !== self::STATUS_LOWONGAN_AKTIF) {
                    throw ValidationException::withMessages([
                        'lowongan_id' => 'Lowongan tidak ditemukan atau sudah tidak aktif.',
                    ]);
                }

                $lamaran = Lamaran::create([
                    'lowongan_id' => $data['lowongan_id'],
                    'freelancer_profile_id' => $lockedProfile->getKey(),
                    'proposal' => $data['proposal'],
                    'penawaran_harga' => $data['penawaran_harga'],
                    'estimasi_hari' => $data['estimasi_hari'],
                    'status' => StatusLamaran::DIKIRIM,
                ]);

                $this->logAktivitasService->catat(
                    userId: $userId,
                    aksi: 'KIRIM_LAMARAN',
                    entitas: $lamaran,
                    dataBaru: [
                        'lowongan_id' => $lamaran->lowongan_id,
                        'penawaran_harga' => $lamaran->penawaran_harga,
                        'estimasi_hari' => $lamaran->estimasi_hari,
                        'status' => $lamaran->status->value,
                    ]
                );

                return $lamaran;
            });
        } catch (UniqueConstraintViolationException $exception) {
            throw ValidationException::withMessages([
                'lowongan_id' => 'Anda masih memiliki lamaran aktif untuk lowongan ini.',
            ]);
        }
    }

    /**
     * @throws ValidationException
     */
    public function tarik(Lamaran $lamaran, int $userId): Lamaran
    {
        return DB::transaction(function () use ($lamaran, $userId) {
            /** @var Lamaran $lockedLamaran */
            $lockedLamaran = Lamaran::query()
                ->whereKey($lamaran->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedLamaran->status !== StatusLamaran::DIKIRIM) {
                throw ValidationException::withMessages([
                    'status' => 'Lamaran tidak dapat ditarik karena statusnya sudah berubah.',
                ]);
            }

            $statusLama = $lockedLamaran->status->value;
            $lockedLamaran->update([
                'status' => StatusLamaran::DITARIK,
                'waktu_penarikan' => now(),
            ]);

            $this->logAktivitasService->catat(
                userId: $userId,
                aksi: 'TARIK_LAMARAN',
                entitas: $lockedLamaran,
                dataLama: ['status' => $statusLama],
                dataBaru: ['status' => $lockedLamaran->status->value]
            );

            return $lockedLamaran;
        });
    }

    /**
     * Satu-satunya sumber kuota lamaran yang dibaca service.
     *
     * @throws ValidationException
     */
    private function kuotaHarian(FreelancerProfile $profile): int
    {
        $tingkat = $profile->tingkatPengalaman;

        if ($profile->tingkat_id === null || $tingkat === null) {
            throw ValidationException::withMessages([
                'tingkat_id' => 'Tingkat pengalaman Freelancer belum ditetapkan. Hubungi Admin sebelum mengirim lamaran.',
            ]);
        }

        return $this->configurationService->kuotaLamaranHarianEfektif($tingkat);
    }

    /**
     * @return array{terpakai: int, batas: ?int, tersisa: ?int, tingkat: ?string}
     */
    public function ringkasanKuota(?FreelancerProfile $profile): array
    {
        if ($profile === null) {
            return [
                'terpakai' => 0,
                'batas' => null,
                'tersisa' => null,
                'tingkat' => null,
            ];
        }

        $profile->loadMissing('tingkatPengalaman');
        $tingkat = $profile->tingkatPengalaman;
        $batas = $profile->tingkat_id !== null && $tingkat !== null
            ? $this->kuotaHarian($profile)
            : null;
        $terpakai = $this->jumlahLamaranHariIni($profile);

        return [
            'terpakai' => $terpakai,
            'batas' => $batas,
            'tersisa' => $batas === null ? null : max(0, $batas - $terpakai),
            'tingkat' => $tingkat?->nama,
        ];
    }

    /**
     * @return array<string, int>
     */
    public function statistikLamaran(?FreelancerProfile $profile): array
    {
        $jumlahPerStatus = Lamaran::query()
            ->where('freelancer_profile_id', $profile?->getKey() ?? 0)
            ->selectRaw('status, COUNT(*) AS total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $statistik = ['total' => 0];

        foreach (StatusLamaran::cases() as $status) {
            $jumlah = (int) ($jumlahPerStatus[$status->value] ?? 0);
            $statistik[$status->value] = $jumlah;
            $statistik['total'] += $jumlah;
        }

        return $statistik;
    }

    private function statusLowongan(int $lowonganId): ?string
    {
        $lockedLowongan = DB::table('lowongan')
            ->where('id', $lowonganId)
            ->whereNull('deleted_at')
            // Write-lock order: freelancer_profiles -> lowongan -> lamaran.
            ->lockForUpdate()
            ->first();

        return $lockedLowongan?->status;
    }

    private function jumlahLamaranHariIni(FreelancerProfile $profile): int
    {
        $nowWib = Carbon::now('Asia/Jakarta')->copy();
        $timezoneAplikasi = config('app.timezone') ?: date_default_timezone_get();
        $awalHari = $nowWib->copy()->startOfDay()->setTimezone($timezoneAplikasi);
        $awalBesok = $nowWib->copy()->startOfDay()->addDay()->setTimezone($timezoneAplikasi);

        return Lamaran::query()
            ->where('freelancer_profile_id', $profile->getKey())
            ->where('created_at', '>=', $awalHari)
            ->where('created_at', '<', $awalBesok)
            ->count();
    }
}
