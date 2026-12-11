<?php

declare(strict_types=1);

namespace App\Modules\Verifikasi\Services;

use App\Models\User;
use App\Modules\Konfigurasi\Services\ConfigurationService;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Shared\Services\LogAktivitasService;
use App\Modules\Shared\Services\PrivateFileCleanupService;
use App\Modules\Verifikasi\Enums\JalurVerifikasi;
use App\Modules\Verifikasi\Enums\StatusPengajuan;
use App\Modules\Verifikasi\Models\DokumenVerifikasi;
use App\Modules\Verifikasi\Models\PengajuanVerifikasi;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Throwable;

class VerifikasiService
{
    /**
     * Nilai status_verifikasi profil yang dianggap sudah terverifikasi
     * (selaras dengan STATUS_VERIFIKASI_DITERIMA pada Modul 4).
     *
     * @var list<string>
     */
    private const STATUS_TERVERIFIKASI = ['Approved', 'Verified', 'Terverifikasi'];

    private const LABEL_JALUR = [
        'akademik' => 'Jalur Akademik',
        'profesional' => 'Jalur Profesional Mandiri',
    ];

    public function __construct(
        private readonly ConfigurationService $configurationService,
        private readonly LogAktivitasService $logAktivitasService,
        private readonly PrivateFileCleanupService $privateFileCleanupService,
    ) {}

    /**
     * Data halaman verifikasi untuk Freelancer yang sedang login.
     *
     * @return array<string, mixed>
     */
    public function halaman(User $user): array
    {
        $profile = $user->freelancerProfile;

        $pengajuan = $profile === null
            ? null
            : PengajuanVerifikasi::query()
                ->with('dokumen.jenisDokumen')
                ->where('freelancer_profile_id', $profile->id)
                ->orderByDesc('id')
                ->first();

        return [
            'status_verifikasi' => $profile?->status_verifikasi ?? 'Belum Terverifikasi',
            'bisa_mengajukan' => $profile !== null && $this->bisaMengajukan($profile),
            'pengajuan' => $pengajuan === null ? null : $this->ringkasPengajuan($pengajuan),
            'persyaratan' => $this->persyaratan(),
        ];
    }

    /**
     * Daftar jenis dokumen aktif per jalur untuk kebutuhan formulir
     * dan validasi. Sumber tunggal: ConfigurationService (tanpa hardcode).
     *
     * @return array{akademik:list<array<string,mixed>>,profesional:list<array<string,mixed>>}
     */
    public function persyaratan(): array
    {
        $hasil = ['akademik' => [], 'profesional' => []];

        foreach ($this->configurationService->daftarJenisDokumen() as $jenis) {
            if (! $jenis['aktif'] || ! isset($hasil[$jenis['jalur']])) {
                continue;
            }

            $tipe = $jenis['kelompok_alternatif'] !== null
                ? 'kelompok'
                : ($jenis['wajib'] ? 'wajib' : 'opsional');

            $hasil[$jenis['jalur']][] = [
                'id' => $jenis['id'],
                'nama' => $jenis['nama'],
                'tipe' => $tipe,
                'kelompok_alternatif' => $jenis['kelompok_alternatif'],
            ];
        }

        return $hasil;
    }

    /**
     * Struktur persyaratan dokumen untuk satu jalur, dipakai bersama oleh
     * Form Request (aturan field) dan service (cek kelengkapan).
     *
     * @return array{wajib:list<int>,kelompok:array<string,list<int>>,diizinkan:list<int>}
     */
    public function wajibDokumen(string $jalur): array
    {
        $wajib = [];
        $kelompok = [];
        $diizinkan = [];

        foreach ($this->persyaratan()[$jalur] ?? [] as $jenis) {
            $diizinkan[] = $jenis['id'];

            if ($jenis['tipe'] === 'wajib') {
                $wajib[] = $jenis['id'];
            } elseif ($jenis['tipe'] === 'kelompok' && $jenis['kelompok_alternatif'] !== null) {
                $kelompok[$jenis['kelompok_alternatif']][] = $jenis['id'];
            }
        }

        return ['wajib' => $wajib, 'kelompok' => $kelompok, 'diizinkan' => $diizinkan];
    }

    /**
     * Membuat pengajuan verifikasi baru milik Freelancer.
     *
     * @param  array<int|string, mixed>  $berkas  peta jenis_dokumen_id => UploadedFile
     *
     * @throws ValidationException
     */
    public function ajukan(User $user, string $jalur, array $berkas): PengajuanVerifikasi
    {
        $jalurEnum = JalurVerifikasi::tryFrom($jalur);

        if ($jalurEnum === null) {
            throw ValidationException::withMessages([
                'jalur' => 'Jalur verifikasi harus akademik atau profesional.',
            ]);
        }

        $storedPaths = [];

        try {
            return DB::transaction(function () use ($user, $jalurEnum, $berkas, &$storedPaths): PengajuanVerifikasi {
                $profile = FreelancerProfile::query()
                    ->where('user_id', $user->id)
                    ->lockForUpdate()
                    ->first();

                if ($profile === null) {
                    throw ValidationException::withMessages([
                        'profil' => 'Profil freelancer tidak ditemukan.',
                    ]);
                }

                if (in_array($profile->status_verifikasi, self::STATUS_TERVERIFIKASI, true)) {
                    throw ValidationException::withMessages([
                        'jalur' => 'Profil Anda sudah terverifikasi dan tidak perlu mengajukan ulang.',
                    ]);
                }

                $masihPending = PengajuanVerifikasi::query()
                    ->where('freelancer_profile_id', $profile->id)
                    ->where('status', StatusPengajuan::PENDING)
                    ->lockForUpdate()
                    ->exists();

                if ($masihPending) {
                    throw ValidationException::withMessages([
                        'jalur' => 'Anda masih memiliki pengajuan yang sedang diproses.',
                    ]);
                }

                $dokumen = array_filter($berkas, fn (mixed $file): bool => $file instanceof UploadedFile);
                $this->pastikanDokumenLengkap($jalurEnum->value, $dokumen);

                $pengajuan = PengajuanVerifikasi::query()->create([
                    'freelancer_profile_id' => $profile->id,
                    'jalur' => $jalurEnum,
                    'status' => StatusPengajuan::PENDING,
                ]);

                foreach ($dokumen as $jenisDokumenId => $file) {
                    /** @var UploadedFile $file */
                    $path = $file->store("verifikasi/{$pengajuan->id}", 'local');

                    if (! is_string($path)) {
                        throw new RuntimeException('Dokumen verifikasi gagal disimpan ke disk privat.');
                    }

                    $storedPaths[] = $path;

                    DokumenVerifikasi::query()->create([
                        'pengajuan_verifikasi_id' => $pengajuan->id,
                        'jenis_dokumen_id' => (int) $jenisDokumenId,
                        'file_path' => $path,
                    ]);
                }

                $profile->update(['jalur_verifikasi' => $jalurEnum->value]);

                $this->logAktivitasService->catat(
                    userId: $user->id,
                    aksi: 'AJUKAN_VERIFIKASI',
                    entitas: $pengajuan,
                    dataBaru: [
                        'jalur' => $jalurEnum->value,
                        'status' => StatusPengajuan::PENDING->value,
                        'jumlah_dokumen' => count($dokumen),
                    ]
                );

                return $pengajuan;
            });
        } catch (Throwable $exception) {
            foreach ($storedPaths as $path) {
                try {
                    $deletion = $this->privateFileCleanupService->enqueue($path);
                    $this->privateFileCleanupService->process($deletion);
                } catch (Throwable $cleanupException) {
                    throw new RuntimeException(
                        'Pengajuan gagal dan cleanup berkas verifikasi tertunda: '.$cleanupException->getMessage(),
                        0,
                        $exception
                    );
                }
            }

            throw $exception;
        }
    }

    /**
     * Pengajuan Pending milik Freelancer yang sedang login, jika ada.
     */
    public function pengajuanAktif(User $user): ?PengajuanVerifikasi
    {
        $profile = $user->freelancerProfile;

        if ($profile === null) {
            return null;
        }

        return PengajuanVerifikasi::query()
            ->where('freelancer_profile_id', $profile->id)
            ->where('status', StatusPengajuan::PENDING)
            ->orderByDesc('id')
            ->first();
    }

    /**
     * Membatalkan pengajuan Pending. Berkas fisik sengaja dipertahankan
     * (status Dibatalkan tanpa hapus fisik, sesuai UC-08 8b).
     *
     * @throws ValidationException
     */
    public function batalkan(User $user, PengajuanVerifikasi $pengajuan): PengajuanVerifikasi
    {
        return DB::transaction(function () use ($user, $pengajuan): PengajuanVerifikasi {
            $pengajuan = PengajuanVerifikasi::query()
                ->whereKey($pengajuan->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            $profile = FreelancerProfile::query()
                ->whereKey($pengajuan->freelancer_profile_id)
                ->firstOrFail();

            if ($profile->user_id !== $user->id || $pengajuan->status !== StatusPengajuan::PENDING) {
                throw ValidationException::withMessages([
                    'status' => 'Hanya pengajuan Pending milik sendiri yang dapat dibatalkan.',
                ]);
            }

            $dataLama = ['status' => $pengajuan->status->value];
            $pengajuan->update(['status' => StatusPengajuan::DIBATALKAN]);

            $this->logAktivitasService->catat(
                userId: $user->id,
                aksi: 'BATALKAN_PENGAJUAN_VERIFIKASI',
                entitas: $pengajuan,
                dataLama: $dataLama,
                dataBaru: ['status' => StatusPengajuan::DIBATALKAN->value]
            );

            return $pengajuan;
        });
    }

    private function bisaMengajukan(FreelancerProfile $profile): bool
    {
        if (in_array($profile->status_verifikasi, self::STATUS_TERVERIFIKASI, true)) {
            return false;
        }

        return ! PengajuanVerifikasi::query()
            ->where('freelancer_profile_id', $profile->id)
            ->where('status', StatusPengajuan::PENDING)
            ->exists();
    }

    /**
     * @param  array<int|string, mixed>  $dokumen
     *
     * @throws ValidationException
     */
    private function pastikanDokumenLengkap(string $jalur, array $dokumen): void
    {
        $aturan = $this->wajibDokumen($jalur);
        $errors = [];

        foreach ($aturan['wajib'] as $jenisId) {
            if (! isset($dokumen[$jenisId])) {
                $errors["dokumen.{$jenisId}"] = 'Dokumen wajib untuk jalur ini belum diunggah.';
            }
        }

        foreach ($aturan['kelompok'] as $namaKelompok => $ids) {
            $ada = false;

            foreach ($ids as $jenisId) {
                if (isset($dokumen[$jenisId])) {
                    $ada = true;
                    break;
                }
            }

            if (! $ada) {
                $errors['dokumen'] = "Minimal satu dokumen dari kelompok {$namaKelompok} wajib diunggah.";
            }
        }

        foreach (array_keys($dokumen) as $jenisId) {
            if (! in_array((int) $jenisId, $aturan['diizinkan'], true)) {
                $errors['dokumen'] = 'Terdapat jenis dokumen yang tidak berlaku untuk jalur yang dipilih.';
                break;
            }
        }

        if ($errors !== []) {
            throw ValidationException::withMessages($errors);
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function ringkasPengajuan(PengajuanVerifikasi $pengajuan): array
    {
        return [
            'id' => $pengajuan->id,
            'jalur' => $pengajuan->jalur->value,
            'jalur_label' => self::LABEL_JALUR[$pengajuan->jalur->value] ?? $pengajuan->jalur->value,
            'status' => $pengajuan->status->value,
            'alasan_penolakan' => $pengajuan->alasan_penolakan,
            'diajukan_pada' => $pengajuan->created_at?->toIso8601String(),
            'waktu_tinjau' => $pengajuan->waktu_tinjau?->toIso8601String(),
            'dokumen' => $pengajuan->dokumen
                ->map(fn (DokumenVerifikasi $dokumen): array => [
                    'id' => $dokumen->id,
                    'jenis' => $dokumen->jenisDokumen?->nama ?? 'Jenis dokumen tidak dikenal',
                    'nama_berkas' => basename($dokumen->file_path),
                ])
                ->values()
                ->all(),
        ];
    }
}
