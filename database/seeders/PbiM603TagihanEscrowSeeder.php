<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Pembayaran\Enums\StatusInvoice;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Pembayaran\Services\TagihanEscrowService;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Enums\StatusAkun;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Data demo PBI-M6-03 (KE-23) — Tagihan dan setoran escrow.
 *
 * Jalankan: php artisan db:seed --class=PbiM603TagihanEscrowSeeder
 * Belum didaftarkan di DatabaseSeeder (hotspot, menunggu PM). Idempoten: aman dijalankan ulang.
 *
 * Skenario:
 * 1. Proyek "Menunggu Pendanaan" milik PbiM501Seeder -> tagihan Belum Dibayar (aktif).
 * 2. Proyek demo -> tagihan Belum Dibayar (aktif).
 * 3. Proyek demo -> tagihan Belum Dibayar yang sudah lewat batas (untuk demo scheduler).
 * 4. Proyek demo -> tagihan Dana Ditahan (sudah disetor, proyek Berjalan).
 */
class PbiM603TagihanEscrowSeeder extends Seeder
{
    public function run(TagihanEscrowService $tagihanEscrowService): void
    {
        $this->call([PengaturanSistemSeeder::class, PbiM501Seeder::class]);

        $this->pastikanAdmin();

        $klien = User::query()->where('email', 'klien@jobmate.test')->firstOrFail();
        $klienProfile = KlienProfile::query()->where('user_id', $klien->id)->firstOrFail();
        $freelancerProfile = FreelancerProfile::query()
            ->whereHas('user', fn ($q) => $q->where('email', 'freelancer@jobmate.test'))
            ->firstOrFail();

        // 1. Proyek Menunggu Pendanaan dari PbiM501Seeder (proyek ini tidak disetor agar M501 tetap idempoten).
        $proyekM501 = Proyek::query()
            ->where('klien_profile_id', $klienProfile->id)
            ->where('freelancer_profile_id', $freelancerProfile->id)
            ->where('harga_disepakati', '2000000.00')
            ->first();

        if ($proyekM501) {
            $this->terbitkanBilaBisa($tagihanEscrowService, $proyekM501);
        }

        // 2. Tagihan aktif.
        $this->terbitkanBilaBisa(
            $tagihanEscrowService,
            $this->proyekDemo($klienProfile->id, $freelancerProfile->id, '3250000.00')
        );

        // 3. Tagihan lewat batas setoran.
        $kedaluwarsa = $this->terbitkanBilaBisa(
            $tagihanEscrowService,
            $this->proyekDemo($klienProfile->id, $freelancerProfile->id, '1750000.00')
        );

        if ($kedaluwarsa && $kedaluwarsa->status === StatusInvoice::BELUM_DIBAYAR && ! $kedaluwarsa->lewatJatuhTempo()) {
            // Khusus data demo: mundurkan batas setoran agar dapat diproses
            // `php artisan tagihan:batalkan-kedaluwarsa`. Bukan alur aplikasi.
            $kedaluwarsa->forceFill(['jatuh_tempo' => now()->subHour()])->save();
        }

        // 4. Tagihan sudah disetor (Dana Ditahan) lewat service.
        $disetor = $this->terbitkanBilaBisa(
            $tagihanEscrowService,
            $this->proyekDemo($klienProfile->id, $freelancerProfile->id, '4500000.00')
        );

        if ($disetor && $disetor->status === StatusInvoice::BELUM_DIBAYAR && ! $disetor->lewatJatuhTempo()) {
            $tagihanEscrowService->setor($klien, $disetor);
        }
    }

    private function pastikanAdmin(): void
    {
        User::query()->firstOrCreate(
            ['email' => 'admin@jobmate.test'],
            [
                'name' => 'Admin JobMate',
                'password' => Hash::make('password'),
                'role' => Role::ADMIN,
                'status' => StatusAkun::AKTIF,
            ]
        );
    }

    /**
     * Proyek demo dikenali dari pasangan profil + harga, bukan status,
     * agar seeder tetap idempoten setelah status proyek berubah.
     */
    private function proyekDemo(int $klienProfileId, int $freelancerProfileId, string $harga): Proyek
    {
        return Proyek::query()->firstOrCreate(
            [
                'klien_profile_id' => $klienProfileId,
                'freelancer_profile_id' => $freelancerProfileId,
                'harga_disepakati' => $harga,
            ],
            ['status' => StatusProyek::MENUNGGU_PENDANAAN]
        );
    }

    /**
     * Menerbitkan tagihan lewat service; proyek yang sudah tidak Menunggu Pendanaan
     * dan belum punya tagihan dilewati (tidak membuat data keuangan di luar service).
     */
    private function terbitkanBilaBisa(TagihanEscrowService $service, Proyek $proyek): ?Invoice
    {
        $ada = Invoice::query()->where('proyek_id', $proyek->id)->first();

        if ($ada) {
            return $ada;
        }

        if ($proyek->status !== StatusProyek::MENUNGGU_PENDANAAN) {
            return null;
        }

        return $service->terbitkanTagihan($proyek->id);
    }
}
