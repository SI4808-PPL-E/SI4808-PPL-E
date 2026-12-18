<?php

declare(strict_types=1);

namespace App\Modules\Profil\Services;

use App\Models\User;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class AccountProfileService
{
    public function update(User $user, array $validated): void
    {
        DB::transaction(function () use ($user, $validated): void {
            $user = User::query()->lockForUpdate()->findOrFail($user->getKey());
            $user->fill(Arr::only($validated, ['name', 'email']));

            if ($user->isDirty('email')) {
                $user->email_verified_at = null;
            }

            if (! $user->save()) {
                throw new RuntimeException('Perubahan akun gagal disimpan.');
            }

            $organization = Arr::only($validated, ['nama_organisasi', 'jenis', 'alamat']);
            if ($user->isKlien() && $organization !== []) {
                $profile = $user->klienProfile()->firstOrNew();
                if (! $profile->fill($organization)->save()) {
                    throw new RuntimeException('Profil organisasi gagal disimpan.');
                }
            }
        });
    }
}
