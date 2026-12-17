<?php

declare(strict_types=1);

namespace App\Modules\Keahlian\Services;

use App\Models\User;
use App\Modules\Konfigurasi\Models\Keahlian;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Shared\Services\LogAktivitasService;
use App\Modules\Shared\Services\PrivateFileCleanupService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class ProfilKeahlianCvService
{
    public function __construct(
        private readonly LogAktivitasService $logAktivitasService,
        private readonly PrivateFileCleanupService $privateFileCleanupService,
    ) {}

    /**
     * @return array{
     *     skillOptions:list<array{id:int,nama:string,aktif:bool}>,
     *     selectedSkillIds:list<int>,
     *     cv:?array{nama:string,url:string}
     * }
     */
    public function dataHalaman(FreelancerProfile $profile): array
    {
        $selectedSkillIds = DB::table('freelancer_keahlian')
            ->where('freelancer_profile_id', $profile->getKey())
            ->orderBy('keahlian_id')
            ->pluck('keahlian_id')
            ->map(static fn (int|string $id): int => (int) $id)
            ->all();

        $skillOptions = Keahlian::query()
            ->where('aktif', true)
            ->orWhereIn('id', $selectedSkillIds)
            ->orderBy('nama')
            ->get(['id', 'nama', 'aktif'])
            ->map(static fn (Keahlian $keahlian): array => [
                'id' => $keahlian->id,
                'nama' => $keahlian->nama,
                'aktif' => $keahlian->aktif,
            ])
            ->all();

        return [
            'skillOptions' => $skillOptions,
            'selectedSkillIds' => $selectedSkillIds,
            'cv' => $profile->cv_path
                ? [
                    'nama' => $profile->cv_nama_asli ?? 'CV.pdf',
                    'url' => route('freelancer-profile.cv.download', $profile),
                ]
                : null,
        ];
    }

    /**
     * @param  list<int>  $keahlianIds
     */
    public function perbaruiKeahlian(User $freelancer, FreelancerProfile $profile, array $keahlianIds): void
    {
        $keahlianIds = array_map('intval', $keahlianIds);

        DB::transaction(function () use ($freelancer, $profile, $keahlianIds): void {
            $profile = FreelancerProfile::query()
                ->whereKey($profile->getKey())
                ->lockForUpdate()
                ->firstOrFail();
            $lama = DB::table('freelancer_keahlian')
                ->where('freelancer_profile_id', $profile->getKey())
                ->orderBy('keahlian_id')
                ->pluck('keahlian_id')
                ->map(static fn (int|string $id): int => (int) $id)
                ->all();

            $idLama = array_fill_keys($lama, true);
            $keahlianBaruNonaktif = Keahlian::query()
                ->whereIn('id', $keahlianIds)
                ->where('aktif', false)
                ->whereNotIn('id', array_keys($idLama))
                ->exists();

            if ($keahlianBaruNonaktif) {
                throw ValidationException::withMessages([
                    'keahlian_ids' => 'Skill baru harus dipilih dari master skill yang aktif.',
                ]);
            }

            $namaKeahlianLama = Keahlian::query()
                ->whereIn('id', $lama)
                ->orderBy('id')
                ->pluck('nama', 'id')
                ->all();

            DB::table('freelancer_keahlian')
                ->where('freelancer_profile_id', $profile->getKey())
                ->delete();

            if ($keahlianIds !== []) {
                $waktu = now();
                DB::table('freelancer_keahlian')->insert(
                    array_map(
                        static fn (int $id): array => [
                            'freelancer_profile_id' => $profile->getKey(),
                            'keahlian_id' => $id,
                            'created_at' => $waktu,
                            'updated_at' => $waktu,
                        ],
                        $keahlianIds
                    )
                );
            }

            $namaKeahlianBaru = Keahlian::query()
                ->whereIn('id', $keahlianIds)
                ->orderBy('id')
                ->pluck('nama', 'id')
                ->all();

            $this->logAktivitasService->catat(
                userId: $freelancer->id,
                aksi: 'UBAH_SKILL_PROFIL',
                entitas: $profile,
                dataLama: ['keahlian' => $namaKeahlianLama],
                dataBaru: ['keahlian' => $namaKeahlianBaru]
            );
        });
    }

    public function unggahCv(User $freelancer, FreelancerProfile $profile, UploadedFile $file): void
    {
        $pathBaru = $file->store("cv/{$freelancer->id}", 'local');

        if (! is_string($pathBaru)) {
            throw new RuntimeException('CV baru gagal disimpan ke disk privat.');
        }

        try {
            $pathLama = DB::transaction(function () use ($freelancer, $profile, $file, $pathBaru): ?string {
                $profile = FreelancerProfile::query()
                    ->whereKey($profile->getKey())
                    ->lockForUpdate()
                    ->firstOrFail();
                $pathLama = $profile->cv_path;
                $dataLama = [
                    'cv_path' => $pathLama,
                    'cv_nama_asli' => $profile->cv_nama_asli,
                ];

                $profile->setAttribute('cv_path', $pathBaru);
                $profile->setAttribute('cv_nama_asli', $file->getClientOriginalName());
                $profile->save();

                $this->logAktivitasService->catat(
                    userId: $freelancer->id,
                    aksi: $pathLama ? 'GANTI_CV_FREELANCER' : 'UNGGAH_CV_FREELANCER',
                    entitas: $profile,
                    dataLama: $dataLama,
                    dataBaru: [
                        'cv_path' => $pathBaru,
                        'cv_nama_asli' => $profile->cv_nama_asli,
                    ]
                );

                if ($pathLama !== null && $pathLama !== $pathBaru) {
                    $this->privateFileCleanupService->enqueue($pathLama);
                }

                return $pathLama;
            });
        } catch (Throwable $exception) {
            try {
                $deletion = $this->privateFileCleanupService->enqueue($pathBaru);
                $this->privateFileCleanupService->process($deletion);
            } catch (Throwable $cleanupException) {
                throw new RuntimeException(
                    'Pembaruan CV gagal dan cleanup berkas baru tertunda: '.$cleanupException->getMessage(),
                    0,
                    $exception
                );
            }

            throw $exception;
        }

        if ($pathLama !== null && $pathLama !== $pathBaru) {
            try {
                $this->privateFileCleanupService->process(
                    $this->privateFileCleanupService->enqueue($pathLama)
                );
            } catch (RuntimeException $exception) {
                throw new RuntimeException(
                    'CV baru tersimpan, tetapi cleanup berkas CV lama tertunda.',
                    0,
                    $exception
                );
            }
        }
    }

    public function hapusCv(User $freelancer, FreelancerProfile $profile): void
    {
        $pathLama = DB::transaction(function () use ($freelancer, $profile): ?string {
            $profile = FreelancerProfile::query()
                ->whereKey($profile->getKey())
                ->lockForUpdate()
                ->firstOrFail();
            $pathLama = $profile->cv_path;

            if ($pathLama === null) {
                throw ValidationException::withMessages([
                    'cv' => 'Belum ada CV yang dapat dihapus.',
                ]);
            }

            $dataLama = [
                'cv_path' => $pathLama,
                'cv_nama_asli' => $profile->cv_nama_asli,
            ];
            $profile->setAttribute('cv_path', null);
            $profile->setAttribute('cv_nama_asli', null);
            $profile->save();

            $this->logAktivitasService->catat(
                userId: $freelancer->id,
                aksi: 'HAPUS_CV_FREELANCER',
                entitas: $profile,
                dataLama: $dataLama,
                dataBaru: ['cv_path' => null, 'cv_nama_asli' => null]
            );

            $this->privateFileCleanupService->enqueue($pathLama);

            return $pathLama;
        });

        if ($pathLama !== null) {
            try {
                $this->privateFileCleanupService->process(
                    $this->privateFileCleanupService->enqueue($pathLama)
                );
            } catch (RuntimeException) {
                throw ValidationException::withMessages([
                    'cv' => 'CV dihapus dari profil, tetapi berkas fisiknya masih dalam antrean cleanup dan akan dicoba ulang.',
                ]);
            }
        }
    }

    public function unduhCv(User $requester, FreelancerProfile $profile): StreamedResponse
    {
        $path = $profile->cv_path;

        if (! $path || ! Storage::disk('local')->exists($path)) {
            abort(404, 'CV tidak ditemukan.');
        }

        $this->logAktivitasService->catat(
            userId: $requester->id,
            aksi: 'UNDUH_CV_FREELANCER',
            entitas: $profile,
            dataBaru: ['cv_path' => $path]
        );

        return Storage::disk('local')->download(
            $path,
            $profile->cv_nama_asli ?? 'CV.pdf',
            [
                'Content-Type' => 'application/pdf',
                'Cache-Control' => 'private, no-store',
                'X-Content-Type-Options' => 'nosniff',
            ]
        );
    }
}
