<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Policies;

use App\Models\User;
use App\Modules\Proyek\Models\DiskusiProyek;
use App\Modules\Proyek\Models\Proyek;

/**
 * Policy Diskusi Proyek (PBI-M5-03 / UC-25).
 *
 * Dua pengecekan DIPISAH sesuai kesepakatan tim:
 *  - Kepemilikan pesan (sunting/hapus)  : $user->id === $pesan->user_id
 *  - Partisipasi proyek (baca/tulis)    : profil klien/freelancer pemilik proyek,
 *    pola sama seperti ProyekPolicy yang sudah ada (admin boleh baca saja).
 */
class DiskusiProyekPolicy
{
    /**
     * Baca satu pesan: admin atau partisipan proyek.
     */
    public function view(User $user, DiskusiProyek $pesan): bool
    {
        if ($user->isAdmin()) {
            return true;
        }

        return $this->partisipan($user, $pesan->proyek);
    }

    /**
     * Kirim / balas pesan: partisipan proyek DAN proyek berstatus Berjalan.
     * Proyek selain Berjalan membuat diskusi read-only (baca boleh, tulis ditolak).
     */
    public function kirim(User $user, Proyek $proyek): bool
    {
        return $this->partisipan($user, $proyek) && $proyek->isBerjalan();
    }

    /**
     * Sunting: HANYA pesan milik sendiri, partisipan proyek, dan proyek Berjalan.
     * (Selama proyek Berjalan, sunting boleh tanpa batas waktu — keputusan tim.)
     */
    public function sunting(User $user, DiskusiProyek $pesan): bool
    {
        return $this->milikSendiri($user, $pesan)
            && $this->proyekBerjalan($pesan);
    }

    /**
     * Hapus: HANYA pesan milik sendiri, partisipan proyek, dan proyek Berjalan.
     */
    public function hapus(User $user, DiskusiProyek $pesan): bool
    {
        return $this->milikSendiri($user, $pesan)
            && $this->proyekBerjalan($pesan);
    }

    /**
     * Cek partisipan proyek lewat profil (klien/freelancer), BUKAN lewat
     * users.id — sesuai kesepakatan tim agar tidak mencampur kedua pengecekan.
     */
    private function partisipan(User $user, Proyek $proyek): bool
    {
        if ($user->isKlien() && $user->klienProfile?->id === $proyek->klien_profile_id) {
            return true;
        }

        if ($user->isFreelancer() && $user->freelancerProfile?->id === $proyek->freelancer_profile_id) {
            return true;
        }

        return false;
    }

    /**
     * Pesan milik sendiri (dicek lewat users.id).
     */
    private function milikSendiri(User $user, DiskusiProyek $pesan): bool
    {
        return ! $pesan->trashed()
            && $pesan->user_id === $user->id
            && $this->partisipan($user, $pesan->proyek);
    }

    private function proyekBerjalan(DiskusiProyek $pesan): bool
    {
        return $pesan->proyek->isBerjalan();
    }
}
