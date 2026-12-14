<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Konfigurasi\Services\ConfigurationService;
use App\Modules\Pembayaran\Enums\StatusInvoice;
use App\Modules\Pembayaran\Enums\TipeMutasi;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Pembayaran\Models\MutasiDompet;
use App\Modules\Pembayaran\Services\DompetService;
use App\Modules\Pembayaran\Services\TagihanEscrowService;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\Proyek;
use Illuminate\Database\Seeder;

/**
 * Data demo PBI-M6-04 (KE-27) — Pelepasan dana dan dompet virtual.
 *
 * Jalankan: php artisan db:seed --class=PbiM604DompetSeeder
 * Belum didaftarkan di DatabaseSeeder (hotspot, menunggu PM). Idempoten: aman dijalankan ulang.
 *
 * Memakai akun demo M6-03 (klien@jobmate.test, freelancer@jobmate.test, admin@jobmate.test).
 *
 * Skenario:
 * 1. Fixture proyek Selesai + tagihan Dana Ditahan -> dana dilepas lewat TagihanEscrowService::lepasDana().
 * 2. Satu penarikan saldo (simulasi) lewat DompetService::tarikSaldo().
 *
 * Batasan: ProyekService belum memiliki transisi Berjalan -> Selesai (milik PBI-M5-02).
 * Seeder ini TIDAK mengubah status proyek yang sudah ada (proyek Dana Ditahan milik M6-03
 * tetap Berjalan). Sebagai gantinya dibuat satu fixture proyek yang langsung berstatus Selesai
 * beserta tagihan Dana Ditahan, seperti fixture pada feature test. Ini data demo, bukan alur
 * aplikasi; ganti dengan transisi ProyekService setelah M5-02 menyediakannya.
 */
class PbiM604DompetSeeder extends Seeder
{
    private const HARGA_FIXTURE = '2750000.00';

    private const NOMINAL_TARIK = '500000.00';

    public function run(
        TagihanEscrowService $tagihanEscrowService,
        DompetService $dompetService,
        ConfigurationService $configurationService
    ): void {
        $this->call(PbiM603TagihanEscrowSeeder::class);

        $klienProfile = KlienProfile::query()
            ->whereHas('user', fn ($q) => $q->where('email', 'klien@jobmate.test'))
            ->firstOrFail();
        $freelancer = User::query()->where('email', 'freelancer@jobmate.test')->firstOrFail();
        $freelancerProfile = FreelancerProfile::query()->where('user_id', $freelancer->id)->firstOrFail();

        // 1. Fixture proyek Selesai + tagihan Dana Ditahan, lalu dana dilepas lewat service.
        $proyek = Proyek::query()->firstOrCreate(
            [
                'klien_profile_id' => $klienProfile->id,
                'freelancer_profile_id' => $freelancerProfile->id,
                'harga_disepakati' => self::HARGA_FIXTURE,
            ],
            [
                'status' => StatusProyek::SELESAI,
                'tgl_mulai' => now()->subDays(14),
                'tgl_selesai' => now()->subDay(),
            ]
        );

        $this->tagihanDanaDitahan($proyek, $configurationService, $tagihanEscrowService);
        $tagihanEscrowService->lepasDana($proyek->id, $klienProfile->user_id);

        // 2. Satu penarikan demo, hanya bila belum pernah ada penarikan.
        $dompet = $dompetService->dompetUntuk($freelancerProfile->id);
        $sudahTarik = MutasiDompet::query()
            ->where('dompet_id', $dompet->id)
            ->where('tipe', TipeMutasi::DEBIT)
            ->exists();

        if (! $sudahTarik && bccomp((string) $dompet->saldo, self::NOMINAL_TARIK, 2) >= 0) {
            $dompetService->tarikSaldo($freelancer, self::NOMINAL_TARIK, '1234 5678 9012');
        }
    }

    /**
     * Tagihan fixture berstatus Dana Ditahan dengan snapshot biaya dari konfigurasi saat ini.
     * Tagihan yang sudah ada (termasuk yang sudah Dilepas) dibiarkan apa adanya.
     */
    private function tagihanDanaDitahan(
        Proyek $proyek,
        ConfigurationService $configurationService,
        TagihanEscrowService $tagihanEscrowService
    ): Invoice {
        $ada = Invoice::query()->where('proyek_id', $proyek->id)->first();

        if ($ada) {
            return $ada;
        }

        $pengaturan = $configurationService->bacaBanyak([
            'biaya_layanan_klien_persen',
            'biaya_layanan_freelancer_persen',
        ]);

        $nominal = self::HARGA_FIXTURE;
        $persenKlien = bcround((string) $pengaturan['biaya_layanan_klien_persen'], 2);
        $persenFreelancer = bcround((string) $pengaturan['biaya_layanan_freelancer_persen'], 2);
        $biayaKlien = $tagihanEscrowService->hitungBiaya($nominal, $persenKlien);

        return Invoice::create([
            'proyek_id' => $proyek->id,
            'nominal_proyek' => $nominal,
            'persen_biaya_klien' => $persenKlien,
            'biaya_klien' => $biayaKlien,
            'persen_biaya_freelancer' => $persenFreelancer,
            'biaya_freelancer' => $tagihanEscrowService->hitungBiaya($nominal, $persenFreelancer),
            'total' => bcadd($nominal, $biayaKlien, 2),
            'jatuh_tempo' => now()->subDays(13),
            'waktu_bayar' => now()->subDays(14),
            'status' => StatusInvoice::DANA_DITAHAN,
        ]);
    }
}
