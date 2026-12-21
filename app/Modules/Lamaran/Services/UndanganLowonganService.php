<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Services;

use App\Models\User;
use App\Modules\Lamaran\Enums\StatusLamaran;
use App\Modules\Lamaran\Enums\StatusUndanganLowongan;
use App\Modules\Lamaran\Models\Lamaran;
use App\Modules\Lamaran\Models\UndanganLowongan;
use App\Modules\Lowongan\Enums\StatusLowongan;
use App\Modules\Lowongan\Models\Lowongan;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Shared\Enums\StatusAkun;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class UndanganLowonganService
{
    public function __construct(
        private readonly LogAktivitasService $logAktivitasService
    ) {}

    /**
     * @return array{id: int, user_id: int, name: string}
     */
    public function freelancerUntukDiundang(User $user): array
    {
        if (
            ! $user->isFreelancer()
            || $user->status !== StatusAkun::AKTIF
        ) {
            throw (new ModelNotFoundException)->setModel(User::class, [$user->getKey()]);
        }

        $profile = FreelancerProfile::query()
            ->where('user_id', $user->getKey())
            ->whereIn('status_verifikasi', FreelancerProfile::STATUS_VERIFIKASI_DITERIMA)
            ->first();

        if ($profile === null) {
            throw (new ModelNotFoundException)->setModel(FreelancerProfile::class, [$user->getKey()]);
        }

        return [
            'id' => (int) $profile->getKey(),
            'user_id' => (int) $user->getKey(),
            'name' => $user->name,
        ];
    }

    /**
     * @return Collection<int, array{id: int, judul: string}>
     */
    public function daftarLowonganAktifKlien(int $klienProfileId): Collection
    {
        return Lowongan::query()
            ->where('klien_profile_id', $klienProfileId)
            ->aktif()
            ->orderByDesc('id')
            ->get(['id', 'judul'])
            ->map(static fn (Lowongan $lowongan): array => [
                'id' => (int) $lowongan->getKey(),
                'judul' => $lowongan->judul,
            ]);
    }

    /**
     * @return Collection<int, array{id: int, judul: string}>
     */
    public function daftarLowonganKlien(int $klienProfileId): Collection
    {
        return Lowongan::query()
            ->withTrashed()
            ->where('klien_profile_id', $klienProfileId)
            ->orderByDesc('id')
            ->get(['id', 'judul'])
            ->map(static fn (Lowongan $lowongan): array => [
                'id' => (int) $lowongan->getKey(),
                'judul' => $lowongan->judul,
            ]);
    }

    public function kirim(
        int $klienProfileId,
        int $lowonganId,
        int $freelancerProfileId,
        string $pesan,
        int $userId
    ): UndanganLowongan {
        try {
            return DB::transaction(function () use (
                $klienProfileId,
                $lowonganId,
                $freelancerProfileId,
                $pesan,
                $userId
            ): UndanganLowongan {
                $lowongan = Lowongan::query()
                    ->whereKey($lowonganId)
                    ->where('klien_profile_id', $klienProfileId)
                    ->where('status', StatusLowongan::AKTIF)
                    ->lockForUpdate()
                    ->first();

                if ($lowongan === null) {
                    throw ValidationException::withMessages([
                        'lowongan_id' => 'Pilih lowongan aktif milik Anda.',
                    ]);
                }

                $this->pastikanLowonganBelumTerisi($lowonganId);

                $freelancer = FreelancerProfile::query()
                    ->with('user')
                    ->whereKey($freelancerProfileId)
                    ->lockForUpdate()
                    ->first();

                if (
                    $freelancer === null
                    || ! $freelancer->user?->isFreelancer()
                    || ! $freelancer->isTerverifikasi()
                    || $freelancer->user?->status !== StatusAkun::AKTIF
                ) {
                    throw ValidationException::withMessages([
                        'freelancer_profile_id' => 'Freelancer harus aktif dan terverifikasi.',
                    ]);
                }

                $sudahMelamar = Lamaran::query()
                    ->where('lowongan_id', $lowonganId)
                    ->where('freelancer_profile_id', $freelancerProfileId)
                    ->where('status', '!=', StatusLamaran::DITARIK->value)
                    ->exists();

                if ($sudahMelamar) {
                    throw ValidationException::withMessages([
                        'lowongan_id' => 'Freelancer sudah pernah melamar pada lowongan ini dan lamarannya belum ditarik.',
                    ]);
                }

                $undanganMenunggu = UndanganLowongan::query()
                    ->where('lowongan_id', $lowonganId)
                    ->where('freelancer_profile_id', $freelancerProfileId)
                    ->where('status', StatusUndanganLowongan::MENUNGGU)
                    ->exists();

                if ($undanganMenunggu) {
                    throw ValidationException::withMessages([
                        'lowongan_id' => 'Undangan yang masih menunggu sudah dikirim untuk lowongan ini.',
                    ]);
                }

                $undangan = UndanganLowongan::create([
                    'lowongan_id' => $lowonganId,
                    'klien_profile_id' => $klienProfileId,
                    'freelancer_profile_id' => $freelancerProfileId,
                    'pesan' => $pesan,
                    'status' => StatusUndanganLowongan::MENUNGGU,
                ]);

                $this->logAktivitasService->catat(
                    userId: $userId,
                    aksi: 'KIRIM_UNDANGAN_LOWONGAN',
                    entitas: $undangan,
                    dataBaru: [
                        'lowongan_id' => $lowonganId,
                        'freelancer_profile_id' => $freelancerProfileId,
                        'status' => StatusUndanganLowongan::MENUNGGU->value,
                    ]
                );

                return $undangan;
            });
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages([
                'lowongan_id' => 'Undangan yang masih menunggu sudah dikirim untuk lowongan ini.',
            ]);
        }
    }

    /**
     * @return LengthAwarePaginator<int, array<string, mixed>>
     */
    public function daftarTerkirim(
        int $klienProfileId,
        ?StatusUndanganLowongan $status = null,
        ?int $lowonganId = null
    ): LengthAwarePaginator {
        return UndanganLowongan::query()
            ->where('klien_profile_id', $klienProfileId)
            ->when($status !== null, fn ($query) => $query->where('status', $status->value))
            ->when($lowonganId !== null, fn ($query) => $query->where('lowongan_id', $lowonganId))
            ->with([
                'lowongan' => fn ($query) => $query
                    ->withTrashed()
                    ->select(['id', 'judul', 'mode', 'status', 'anggaran_min', 'anggaran_maks', 'tenggat', 'deleted_at']),
                'freelancerProfile:id,user_id',
                'freelancerProfile.user:id,name',
                'klienProfile:id,user_id,nama_organisasi',
                'klienProfile.user:id,name',
            ])
            ->latest()
            ->paginate(15)
            ->withQueryString()
            ->through(fn (UndanganLowongan $undangan): array => $this->formatUndangan($undangan));
    }

    /**
     * @return LengthAwarePaginator<int, array<string, mixed>>
     */
    public function daftarMasuk(
        int $freelancerProfileId,
        ?StatusUndanganLowongan $status = null
    ): LengthAwarePaginator {
        return UndanganLowongan::query()
            ->where('freelancer_profile_id', $freelancerProfileId)
            ->when($status !== null, fn ($query) => $query->where('status', $status->value))
            ->with([
                'lowongan' => fn ($query) => $query
                    ->withTrashed()
                    ->select(['id', 'judul', 'mode', 'status', 'anggaran_min', 'anggaran_maks', 'tenggat', 'deleted_at']),
                'klienProfile:id,user_id,nama_organisasi',
                'klienProfile.user:id,name',
                'freelancerProfile:id,user_id',
                'freelancerProfile.user:id,name',
            ])
            ->latest()
            ->paginate(15)
            ->withQueryString()
            ->through(fn (UndanganLowongan $undangan): array => $this->formatUndangan($undangan));
    }

    public function ubahPesan(
        UndanganLowongan $undangan,
        int $klienProfileId,
        string $pesan,
        int $userId
    ): UndanganLowongan {
        return DB::transaction(function () use ($undangan, $klienProfileId, $pesan, $userId): UndanganLowongan {
            $terkunci = $this->kunciUndangan($undangan);

            if ($terkunci->klien_profile_id !== $klienProfileId) {
                throw new ModelNotFoundException;
            }

            $this->pastikanMenunggu($terkunci);
            $pesanLama = $terkunci->pesan;
            $terkunci->update(['pesan' => $pesan]);

            $this->logAktivitasService->catat(
                userId: $userId,
                aksi: 'UBAH_PESAN_UNDANGAN_LOWONGAN',
                entitas: $terkunci,
                dataLama: ['pesan' => $pesanLama],
                dataBaru: ['pesan' => $pesan]
            );

            return $terkunci;
        });
    }

    public function batalkan(
        UndanganLowongan $undangan,
        int $klienProfileId,
        int $userId
    ): UndanganLowongan {
        return DB::transaction(function () use ($undangan, $klienProfileId, $userId): UndanganLowongan {
            $terkunci = $this->kunciUndangan($undangan);

            if ($terkunci->klien_profile_id !== $klienProfileId) {
                throw new ModelNotFoundException;
            }

            $this->pastikanMenunggu($terkunci);
            $terkunci->update(['status' => StatusUndanganLowongan::DIBATALKAN]);

            $this->logAktivitasService->catat(
                userId: $userId,
                aksi: 'BATALKAN_UNDANGAN_LOWONGAN',
                entitas: $terkunci,
                dataLama: ['status' => StatusUndanganLowongan::MENUNGGU->value],
                dataBaru: ['status' => StatusUndanganLowongan::DIBATALKAN->value]
            );

            return $terkunci;
        });
    }

    public function terima(
        UndanganLowongan $undangan,
        int $freelancerProfileId,
        int $userId
    ): UndanganLowongan {
        return $this->respons(
            $undangan,
            $freelancerProfileId,
            StatusUndanganLowongan::DITERIMA,
            null,
            $userId
        );
    }

    public function tolak(
        UndanganLowongan $undangan,
        int $freelancerProfileId,
        ?string $alasan,
        int $userId
    ): UndanganLowongan {
        return $this->respons(
            $undangan,
            $freelancerProfileId,
            StatusUndanganLowongan::DITOLAK,
            $alasan,
            $userId
        );
    }

    /**
     * @return array<string, mixed>
     */
    private function formatUndangan(UndanganLowongan $undangan): array
    {
        $lowongan = $undangan->lowongan;

        return [
            'id' => $undangan->getKey(),
            'pesan' => $undangan->pesan,
            'status' => $undangan->status->value,
            'alasan_tolak' => $undangan->alasan_tolak,
            'waktu_respons' => $undangan->waktu_respons?->toISOString(),
            'created_at' => $undangan->created_at?->toISOString(),
            'lowongan' => $lowongan === null ? null : [
                'id' => $lowongan->getKey(),
                'judul' => $lowongan->judul,
                'mode' => $lowongan->mode->value,
                'status' => $lowongan->trashed() ? 'tidak_aktif' : $lowongan->status->value,
                'aktif' => ! $lowongan->trashed() && $lowongan->isAktif(),
                'anggaran_min' => $lowongan->anggaran_min,
                'anggaran_maks' => $lowongan->anggaran_maks,
                'tenggat' => $lowongan->tenggat?->toDateString(),
            ],
            'freelancer' => $undangan->freelancerProfile === null ? null : [
                'id' => $undangan->freelancerProfile->getKey(),
                'user_id' => $undangan->freelancerProfile->user_id,
                'nama' => $undangan->freelancerProfile->user?->name,
            ],
            'klien' => $undangan->klienProfile === null ? null : [
                'id' => $undangan->klienProfile->getKey(),
                'nama' => $undangan->klienProfile->nama_organisasi,
                'nama_pengguna' => $undangan->klienProfile->user?->name,
            ],
        ];
    }

    private function respons(
        UndanganLowongan $undangan,
        int $freelancerProfileId,
        StatusUndanganLowongan $status,
        ?string $alasan,
        int $userId
    ): UndanganLowongan {
        return DB::transaction(function () use (
            $undangan,
            $freelancerProfileId,
            $status,
            $alasan,
            $userId
        ): UndanganLowongan {
            $terkunci = $this->kunciUndangan($undangan);

            if ($terkunci->freelancer_profile_id !== $freelancerProfileId) {
                throw new ModelNotFoundException;
            }

            $this->pastikanMenunggu($terkunci);

            if ($status === StatusUndanganLowongan::DITERIMA) {
                $lowongan = Lowongan::query()
                    ->withTrashed()
                    ->whereKey($terkunci->lowongan_id)
                    ->lockForUpdate()
                    ->firstOrFail();

                if ($lowongan->trashed() || ! $lowongan->isAktif()) {
                    throw ValidationException::withMessages([
                        'undangan' => 'Undangan hanya dapat diterima selama lowongan masih aktif.',
                    ]);
                }

                $this->pastikanLowonganBelumTerisi((int) $terkunci->lowongan_id, 'undangan');
            }

            $terkunci->update([
                'status' => $status,
                'alasan_tolak' => $alasan,
                'waktu_respons' => now(),
            ]);

            $this->logAktivitasService->catat(
                userId: $userId,
                aksi: $status === StatusUndanganLowongan::DITERIMA
                    ? 'TERIMA_UNDANGAN_LOWONGAN'
                    : 'TOLAK_UNDANGAN_LOWONGAN',
                entitas: $terkunci,
                dataLama: ['status' => StatusUndanganLowongan::MENUNGGU->value],
                dataBaru: [
                    'status' => $status->value,
                    'alasan_tolak' => $alasan,
                ]
            );

            return $terkunci;
        });
    }

    /**
     * Lowongan yang sudah memiliki kandidat diterima atau proyek aktif tidak dapat diundang lagi.
     *
     * @throws ValidationException
     */
    private function pastikanLowonganBelumTerisi(int $lowonganId, string $kunci = 'lowongan_id'): void
    {
        $adaKandidat = Lamaran::query()
            ->where('lowongan_id', $lowonganId)
            ->where('status', StatusLamaran::ACCEPTED)
            ->exists();

        $adaProyek = DB::table('proyek')
            ->join('lamaran', 'lamaran.id', '=', 'proyek.lamaran_id')
            ->where('lamaran.lowongan_id', $lowonganId)
            ->where('proyek.status', '!=', 'Dibatalkan')
            ->exists();

        if ($adaKandidat || $adaProyek) {
            throw ValidationException::withMessages([
                $kunci => 'Lowongan ini sudah memiliki kandidat yang diterima.',
            ]);
        }
    }

    private function kunciUndangan(UndanganLowongan $undangan): UndanganLowongan
    {
        return UndanganLowongan::query()
            ->whereKey($undangan->getKey())
            ->lockForUpdate()
            ->firstOrFail();
    }

    private function pastikanMenunggu(UndanganLowongan $undangan): void
    {
        if ($undangan->status !== StatusUndanganLowongan::MENUNGGU) {
            throw ValidationException::withMessages([
                'status' => 'Undangan hanya dapat diubah saat masih menunggu.',
            ]);
        }
    }
}
