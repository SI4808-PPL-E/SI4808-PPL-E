<?php

declare(strict_types=1);

namespace App\Modules\Ulasan\Services;

use App\Models\User;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Services\LogAktivitasService;
use App\Modules\Ulasan\Models\Ulasan;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class UlasanService
{
    public function __construct(
        protected LogAktivitasService $logAktivitasService
    ) {}

    /**
     * Batas hari sunting ulasan (UC-27 4a).
     * TODO: baca dari service pengaturan_sistem setelah PBI-M2-03 (KE-6) digabung.
     */
    public function batasHariSunting(): int
    {
        return (int) config('modul6.ulasan.batas_sunting_hari');
    }

    /**
     * @throws ValidationException
     */
    public function buat(User $pemberi, Proyek $proyek, array $data): Ulasan
    {
        return DB::transaction(function () use ($pemberi, $proyek, $data): Ulasan {
            $terkunci = Proyek::query()
                ->with(['klienProfile', 'freelancerProfile'])
                ->whereKey($proyek->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            if ($terkunci->status !== StatusProyek::SELESAI) {
                throw ValidationException::withMessages([
                    'ulasan' => 'Ulasan hanya dapat diberikan pada proyek berstatus Selesai.',
                ]);
            }

            $sudahPernah = Ulasan::withTrashed()
                ->where('proyek_id', $terkunci->id)
                ->where('pemberi_id', $pemberi->id)
                ->exists();

            if ($sudahPernah) {
                throw ValidationException::withMessages([
                    'ulasan' => 'Anda sudah pernah memberikan ulasan pada proyek ini.',
                ]);
            }

            $ulasan = Ulasan::create([
                'proyek_id' => $terkunci->id,
                'pemberi_id' => $pemberi->id,
                'penerima_id' => $this->penerimaUntuk($pemberi, $terkunci),
                'rating' => (int) $data['rating'],
                'komentar' => $data['komentar'],
            ]);

            $this->logAktivitasService->catat(
                userId: $pemberi->id,
                aksi: 'TAMBAH_ULASAN',
                entitas: $ulasan,
                dataLama: null,
                dataBaru: $ulasan->toArray()
            );

            return $ulasan;
        });
    }

    /**
     * @throws ValidationException
     */
    public function ubah(User $pemberi, Ulasan $ulasan, array $data): Ulasan
    {
        if (! $ulasan->bisaDisunting($this->batasHariSunting())) {
            throw ValidationException::withMessages([
                'ulasan' => sprintf(
                    'Ulasan hanya dapat diubah maksimal %d hari sejak dikirim.',
                    $this->batasHariSunting()
                ),
            ]);
        }

        $dataLama = $ulasan->toArray();

        $ulasan->update([
            'rating' => (int) $data['rating'],
            'komentar' => $data['komentar'],
        ]);

        $this->logAktivitasService->catat(
            userId: $pemberi->id,
            aksi: 'UBAH_ULASAN',
            entitas: $ulasan,
            dataLama: $dataLama,
            dataBaru: $ulasan->toArray()
        );

        return $ulasan;
    }

    /**
     * Moderasi Admin: ulasan disembunyikan lewat soft delete (UC-27 5a).
     */
    public function hapusModerasi(User $admin, Ulasan $ulasan): void
    {
        $dataLama = $ulasan->toArray();

        $ulasan->delete();

        $this->logAktivitasService->catat(
            userId: $admin->id,
            aksi: 'HAPUS_ULASAN',
            entitas: $ulasan,
            dataLama: $dataLama,
            dataBaru: null
        );
    }

    /**
     * Rata-rata rating yang diterima pengguna. Dipakai profil publik Freelancer (Modul 1)
     * dan info Klien di detail lowongan (Modul 3). Ulasan yang dimoderasi tidak dihitung.
     *
     * @return array{rata_rata: ?float, jumlah: int}
     */
    public function rataRata(int $userId): array
    {
        $hasil = Ulasan::query()
            ->where('penerima_id', $userId)
            ->selectRaw('AVG(rating) as rata_rata, COUNT(*) as jumlah')
            ->first();

        $jumlah = (int) ($hasil?->jumlah ?? 0);

        return [
            'rata_rata' => $jumlah > 0 ? round((float) $hasil->rata_rata, 1) : null,
            'jumlah' => $jumlah,
        ];
    }

    /**
     * Proyek Selesai milik pengguna beserta ulasan yang ia berikan (bila ada).
     *
     * @return Collection<int, Proyek>
     */
    public function proyekSelesaiUntuk(User $user): Collection
    {
        $query = Proyek::query()
            ->with(['klienProfile.user:id,name', 'freelancerProfile.user:id,name'])
            ->where('status', StatusProyek::SELESAI)
            ->latest('id');

        if ($user->isKlien()) {
            $query->where('klien_profile_id', $user->klienProfile?->id);
        } elseif ($user->isFreelancer()) {
            $query->where('freelancer_profile_id', $user->freelancerProfile?->id);
        } else {
            return collect();
        }

        $proyek = $query->get();

        $ulasanSaya = Ulasan::query()
            ->whereIn('proyek_id', $proyek->pluck('id'))
            ->where('pemberi_id', $user->id)
            ->get()
            ->keyBy('proyek_id');

        return $proyek->each(fn (Proyek $p) => $p->setRelation('ulasanSaya', $ulasanSaya->get($p->id)));
    }

    /**
     * @return Collection<int, Ulasan>
     */
    public function diterimaOleh(User $user): Collection
    {
        return Ulasan::query()
            ->with('pemberi:id,name')
            ->where('penerima_id', $user->id)
            ->latest()
            ->get();
    }

    public function daftarAdmin(int $perPage = 10): LengthAwarePaginator
    {
        return Ulasan::query()
            ->with(['pemberi:id,name', 'penerima:id,name'])
            ->latest()
            ->paginate($perPage);
    }

    public function adalahPihakProyek(User $user, Proyek $proyek): bool
    {
        if ($user->isKlien()) {
            return $user->klienProfile?->id === $proyek->klien_profile_id;
        }

        if ($user->isFreelancer()) {
            return $user->freelancerProfile?->id === $proyek->freelancer_profile_id;
        }

        return false;
    }

    private function penerimaUntuk(User $pemberi, Proyek $proyek): int
    {
        return $pemberi->isKlien()
            ? $proyek->freelancerProfile->user_id
            : $proyek->klienProfile->user_id;
    }
}
