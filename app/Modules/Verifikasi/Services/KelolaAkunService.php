<?php

declare(strict_types=1);

namespace App\Modules\Verifikasi\Services;

use App\Models\User;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Enums\StatusAkun;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class KelolaAkunService
{
    public function __construct(
        private readonly LogAktivitasService $logAktivitasService,
    ) {}

    /**
     * @param  array{cari?:?string,peran?:?string,status?:?string}  $filter
     * @return LengthAwarePaginator<int, array<string, mixed>>
     */
    public function daftar(array $filter, int $perHalaman = 15): LengthAwarePaginator
    {
        return User::query()
            ->with([
                'freelancerProfile:id,user_id,status_verifikasi,tingkat_id',
                'freelancerProfile.tingkatPengalaman:id,nama',
            ])
            ->when(
                $filter['cari'] ?? null,
                fn ($query, string $cari) => $query->where(fn ($sub) => $sub
                    ->whereLike('name', "%{$cari}%")
                    ->orWhereLike('email', "%{$cari}%"))
            )
            ->when($filter['peran'] ?? null, fn ($query, string $peran) => $query->where('role', $peran))
            ->when($filter['status'] ?? null, fn ($query, string $status) => $query->where('status', $status))
            ->orderBy('name')
            ->paginate($perHalaman)
            ->withQueryString()
            ->through(fn (User $user): array => [
                'id' => $user->id,
                'nama' => $user->name,
                'email' => $user->email,
                'peran' => $user->role->value,
                'status' => $user->status->value,
                'status_verifikasi' => $user->freelancerProfile?->status_verifikasi,
                'tingkat' => $user->freelancerProfile?->tingkatPengalaman?->nama,
            ]);
    }

    /**
     * @throws ValidationException
     */
    public function ubahStatus(User $admin, User $target, StatusAkun $status, ?string $alasan): User
    {
        return DB::transaction(function () use ($admin, $target, $status, $alasan): User {
            // Lock the active admins in the same order before locking the target.
            $adminAktif = $status === StatusAkun::NONAKTIF && $target->role === Role::ADMIN
                ? $this->jumlahAdminAktifTerkunci()
                : null;
            $target = User::query()->whereKey($target->getKey())->lockForUpdate()->firstOrFail();

            if ($status === StatusAkun::NONAKTIF) {
                if ($target->id === $admin->id) {
                    throw ValidationException::withMessages([
                        'status' => 'Anda tidak dapat menonaktifkan akun sendiri.',
                    ]);
                }

                if ($adminAktif !== null && $adminAktif <= 1) {
                    throw ValidationException::withMessages([
                        'status' => 'Admin terakhir tidak dapat dinonaktifkan.',
                    ]);
                }
            }

            if ($target->status === $status) {
                return $target;
            }

            $statusLama = $target->status->value;
            $target->update(['status' => $status]);

            if ($status === StatusAkun::NONAKTIF) {
                // Cookie "Ingat saya" dapat membuat sesi baru, jadi tokennya ikut dicabut.
                $target->setRememberToken(Str::random(60));
                $target->save();
                DB::table('sessions')->where('user_id', $target->id)->delete();
            }

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: $status === StatusAkun::NONAKTIF ? 'NONAKTIFKAN_AKUN' : 'AKTIFKAN_AKUN',
                entitas: $target,
                dataLama: ['status' => $statusLama],
                dataBaru: ['status' => $status->value, 'alasan' => $alasan]
            );

            return $target;
        });
    }

    private function jumlahAdminAktifTerkunci(): int
    {
        return User::query()
            ->where('role', Role::ADMIN)
            ->where('status', StatusAkun::AKTIF)
            ->orderBy('id')
            ->lockForUpdate()
            ->get(['id'])
            ->count();
    }
}
