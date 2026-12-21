<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Services;

use App\Modules\Lamaran\Enums\StatusLamaran;
use App\Modules\Lamaran\Models\CatatanPelamar;
use App\Modules\Lamaran\Models\Lamaran;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SeleksiPelamarService
{
    public function __construct(
        private readonly LogAktivitasService $logAktivitasService
    ) {}

    /**
     * @return array{id: int, judul: string, status: string}
     */
    public function ringkasanLowongan(int $lowonganId): array
    {
        $lowongan = DB::table('lowongan')
            ->where('id', $lowonganId)
            ->whereNull('deleted_at')
            ->first(['id', 'judul', 'status']);

        if ($lowongan === null) {
            throw (new ModelNotFoundException)->setModel('lowongan', [$lowonganId]);
        }

        return [
            'id' => (int) $lowongan->id,
            'judul' => $lowongan->judul,
            'status' => $lowongan->status,
        ];
    }

    /**
     * @return Collection<int, array{id: int, judul: string, status: string, jumlah_pelamar: int}>
     */
    public function daftarLowonganKlien(int $klienProfileId): Collection
    {
        return DB::table('lowongan as l')
            ->leftJoin('lamaran as lm', 'lm.lowongan_id', '=', 'l.id')
            ->where('l.klien_profile_id', $klienProfileId)
            ->whereNull('l.deleted_at')
            ->select(['l.id', 'l.judul', 'l.status'])
            ->selectRaw('COUNT(lm.id) AS jumlah_pelamar')
            ->groupBy(['l.id', 'l.judul', 'l.status'])
            ->orderByDesc('l.id')
            ->get()
            ->map(static fn (object $lowongan): array => [
                'id' => (int) $lowongan->id,
                'judul' => $lowongan->judul,
                'status' => $lowongan->status,
                'jumlah_pelamar' => (int) $lowongan->jumlah_pelamar,
            ]);
    }

    /**
     * @return LengthAwarePaginator<int, array<string, mixed>>
     */
    public function daftarPelamar(int $lowonganId, ?string $status): LengthAwarePaginator
    {
        $lamarans = Lamaran::query()
            ->where('lowongan_id', $lowonganId)
            ->when($status !== null, fn ($query) => $query->where('status', $status))
            ->with([
                'freelancerProfile:id,user_id,bio,total_bulan_pengalaman,tingkat_id',
                'freelancerProfile.user:id,name',
                'freelancerProfile.tingkatPengalaman:id,nama',
            ])
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return $lamarans->through(fn (Lamaran $lamaran): array => [
            'id' => $lamaran->getKey(),
            'proposal' => $lamaran->proposal,
            'penawaran_harga' => $lamaran->penawaran_harga,
            'estimasi_hari' => $lamaran->estimasi_hari,
            'status' => $lamaran->status->value,
            'created_at' => $lamaran->created_at?->toISOString(),
            'freelancer' => $this->profilAman($lamaran),
        ]);
    }

    /**
     * @return array<string, int>
     */
    public function statistikPelamar(int $lowonganId): array
    {
        $jumlahPerStatus = Lamaran::query()
            ->where('lowongan_id', $lowonganId)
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

    /**
     * @return array{
     *   lamaran: array<string, mixed>,
     *   freelancer: array<string, mixed>,
     *   catatanPelamar: Collection<int, array<string, mixed>>
     * }
     */
    public function detailPelamar(Lamaran $lamaran, int $klienProfileId): array
    {
        $lamaran->load([
            'freelancerProfile:id,user_id,bio,total_bulan_pengalaman,tingkat_id',
            'freelancerProfile.user:id,name',
            'freelancerProfile.tingkatPengalaman:id,nama',
        ]);

        $catatanPelamar = CatatanPelamar::query()
            ->where('lamaran_id', $lamaran->getKey())
            ->where('klien_profile_id', $klienProfileId)
            ->latest()
            ->get(['id', 'lamaran_id', 'klien_profile_id', 'isi', 'waktu_ubah', 'created_at', 'updated_at'])
            ->map(fn (CatatanPelamar $catatan): array => [
                'id' => $catatan->getKey(),
                'isi' => $catatan->isi,
                'waktu_ubah' => $catatan->waktu_ubah?->toISOString(),
                'created_at' => $catatan->created_at?->toISOString(),
                'updated_at' => $catatan->updated_at?->toISOString(),
            ]);

        return [
            'lamaran' => [
                'id' => $lamaran->getKey(),
                'proposal' => $lamaran->proposal,
                'penawaran_harga' => $lamaran->penawaran_harga,
                'estimasi_hari' => $lamaran->estimasi_hari,
                'status' => $lamaran->status->value,
                'waktu_tinjau' => $lamaran->waktu_tinjau?->toISOString(),
                'created_at' => $lamaran->created_at?->toISOString(),
            ],
            'freelancer' => $this->profilAman($lamaran),
            'catatanPelamar' => $catatanPelamar,
        ];
    }

    /**
     * @throws ValidationException
     */
    public function ubahStatus(Lamaran $lamaran, StatusLamaran $statusBaru, int $userId): Lamaran
    {
        return DB::transaction(function () use ($lamaran, $statusBaru, $userId): Lamaran {
            /** @var Lamaran $lamaranTerkunci */
            $lamaranTerkunci = Lamaran::query()
                ->whereKey($lamaran->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            $statusLama = $lamaranTerkunci->status;

            if (! $this->transisiDiizinkan($statusLama, $statusBaru)) {
                throw ValidationException::withMessages([
                    'status' => 'Status lamaran tidak dapat diubah dari kondisi saat ini.',
                ]);
            }

            if ($statusBaru === StatusLamaran::ACCEPTED) {
                $lowongan = DB::table('lowongan')
                    ->where('id', $lamaranTerkunci->lowongan_id)
                    ->whereNull('deleted_at')
                    ->lockForUpdate()
                    ->first(['status']);

                if ($lowongan === null || $lowongan->status !== 'aktif') {
                    throw ValidationException::withMessages([
                        'status' => 'Lowongan sudah tidak aktif sehingga kandidat tidak dapat diterima.',
                    ]);
                }

                $sudahAdaKandidat = Lamaran::query()
                    ->where('lowongan_id', $lamaranTerkunci->lowongan_id)
                    ->whereKeyNot($lamaranTerkunci->getKey())
                    ->where('status', StatusLamaran::ACCEPTED)
                    ->exists();

                if ($sudahAdaKandidat) {
                    throw ValidationException::withMessages([
                        'status' => 'Lowongan ini sudah memiliki kandidat yang diterima. Satu lowongan hanya untuk satu Freelancer.',
                    ]);
                }
            }

            $perubahan = ['status' => $statusBaru];
            if ($statusLama === StatusLamaran::DIKIRIM) {
                $perubahan['waktu_tinjau'] = now();
            }
            if ($statusBaru === StatusLamaran::ACCEPTED) {
                $perubahan['waktu_diterima'] = now();
            }

            $lamaranTerkunci->update($perubahan);
            $dataBaru = ['status' => $statusBaru->value];
            if ($statusBaru === StatusLamaran::ACCEPTED) {
                $dataBaru['waktu_diterima'] = $lamaranTerkunci->waktu_diterima?->toISOString();
            }
            $this->logAktivitasService->catat(
                userId: $userId,
                aksi: 'UBAH_STATUS_LAMARAN',
                entitas: $lamaranTerkunci,
                dataLama: ['status' => $statusLama->value],
                dataBaru: $dataBaru
            );

            return $lamaranTerkunci;
        });
    }

    public function buatCatatan(Lamaran $lamaran, int $klienProfileId, string $isi, int $userId): CatatanPelamar
    {
        return DB::transaction(function () use ($lamaran, $klienProfileId, $isi, $userId): CatatanPelamar {
            $catatan = CatatanPelamar::create([
                'lamaran_id' => $lamaran->getKey(),
                'klien_profile_id' => $klienProfileId,
                'isi' => $isi,
            ]);

            $this->logAktivitasService->catat(
                userId: $userId,
                aksi: 'BUAT_CATATAN_PELAMAR',
                entitas: $catatan,
                dataBaru: ['lamaran_id' => $lamaran->getKey()]
            );

            return $catatan;
        });
    }

    public function ubahCatatan(CatatanPelamar $catatan, string $isi, int $userId): CatatanPelamar
    {
        return DB::transaction(function () use ($catatan, $isi, $userId): CatatanPelamar {
            $catatan->update([
                'isi' => $isi,
                'waktu_ubah' => now(),
            ]);

            $this->logAktivitasService->catat(
                userId: $userId,
                aksi: 'UBAH_CATATAN_PELAMAR',
                entitas: $catatan,
                dataLama: ['lamaran_id' => $catatan->lamaran_id],
                dataBaru: ['lamaran_id' => $catatan->lamaran_id]
            );

            return $catatan;
        });
    }

    public function hapusCatatan(CatatanPelamar $catatan, int $userId): void
    {
        DB::transaction(function () use ($catatan, $userId): void {
            $this->logAktivitasService->catat(
                userId: $userId,
                aksi: 'HAPUS_CATATAN_PELAMAR',
                entitas: $catatan,
                dataLama: ['lamaran_id' => $catatan->lamaran_id]
            );

            $catatan->delete();
        });
    }

    /**
     * @return array{name: ?string, bio: ?string, total_bulan_pengalaman: ?int, tingkat: ?string}
     */
    private function profilAman(Lamaran $lamaran): array
    {
        $profil = $lamaran->freelancerProfile;

        return [
            'name' => $profil?->user?->name,
            'bio' => $profil?->bio,
            'total_bulan_pengalaman' => $profil?->total_bulan_pengalaman,
            'tingkat' => $profil?->tingkatPengalaman?->nama,
        ];
    }

    private function transisiDiizinkan(StatusLamaran $statusLama, StatusLamaran $statusBaru): bool
    {
        return match ($statusLama) {
            StatusLamaran::DIKIRIM => in_array($statusBaru, [
                StatusLamaran::UNDER_REVIEW,
                StatusLamaran::REJECTED,
                StatusLamaran::ACCEPTED,
            ], true),
            StatusLamaran::UNDER_REVIEW => in_array($statusBaru, [
                StatusLamaran::REJECTED,
                StatusLamaran::ACCEPTED,
            ], true),
            default => false,
        };
    }
}
