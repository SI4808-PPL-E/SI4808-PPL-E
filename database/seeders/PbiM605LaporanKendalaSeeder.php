<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Kendala\Enums\KategoriKendala;
use App\Modules\Kendala\Enums\KeputusanKendala;
use App\Modules\Kendala\Models\LaporanKendala;
use App\Modules\Kendala\Services\LaporanKendalaService;
use App\Modules\Pembayaran\Enums\StatusInvoice;
use App\Modules\Pembayaran\Services\TagihanEscrowService;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\Proyek;
use Illuminate\Database\Seeder;

/**
 * Data demo PBI-M6-05 (KE-28) — Laporan kendala dan keputusan pengembalian dana.
 *
 * Jalankan: php artisan db:seed --class=PbiM605LaporanKendalaSeeder
 * Belum didaftarkan di DatabaseSeeder (hotspot, menunggu PM). Idempoten: aman dijalankan ulang.
 *
 * Memakai akun demo M6-03 (klien@jobmate.test, freelancer@jobmate.test, admin@jobmate.test)
 * dan memanggil PbiM604DompetSeeder (berantai ke M6-03 dan M5-01).
 *
 * Skenario (semua lewat service, tanpa ubah status langsung):
 * 1. Proyek demo M6-03 Rp4.500.000 (Berjalan, Dana Ditahan) -> laporan Dilaporkan, siap ditangani Admin.
 * 2. Proyek demo baru (ditagih + disetor) -> laporan diproses lalu diputuskan Lanjutkan Proyek.
 * 3. Proyek demo baru (ditagih + disetor) -> laporan diproses lalu diputuskan Kembalikan Dana
 *    (proyek Dihentikan, tagihan Dikembalikan).
 */
class PbiM605LaporanKendalaSeeder extends Seeder
{
    private const HARGA_DILAPORKAN = '4500000.00';

    private const HARGA_LANJUTKAN = '2250000.00';

    private const HARGA_KEMBALIKAN = '1250000.00';

    public function run(TagihanEscrowService $tagihanEscrowService, LaporanKendalaService $laporanKendalaService): void
    {
        $this->call(PbiM604DompetSeeder::class);

        $klien = User::query()->where('email', 'klien@jobmate.test')->firstOrFail();
        $admin = User::query()->where('email', 'admin@jobmate.test')->firstOrFail();
        $klienProfile = KlienProfile::query()->where('user_id', $klien->id)->firstOrFail();
        $freelancerProfile = FreelancerProfile::query()
            ->whereHas('user', fn ($q) => $q->where('email', 'freelancer@jobmate.test'))
            ->firstOrFail();

        // 1. Laporan aktif pada proyek Dana Ditahan milik seeder M6-03.
        $proyekDilaporkan = Proyek::query()
            ->where('klien_profile_id', $klienProfile->id)
            ->where('freelancer_profile_id', $freelancerProfile->id)
            ->where('harga_disepakati', self::HARGA_DILAPORKAN)
            ->first();

        if ($proyekDilaporkan && $this->dapatDilaporkan($proyekDilaporkan)) {
            $laporanKendalaService->buat(
                $klien,
                $proyekDilaporkan->id,
                KategoriKendala::KETERLAMBATAN_PENGERJAAN,
                'Milestone pertama sudah lewat tenggat satu minggu dan belum ada bukti kerja yang diunggah Freelancer.'
            );
        }

        // 2. Laporan diputuskan Lanjutkan Proyek.
        $this->laporanDiputuskan(
            $laporanKendalaService,
            $this->proyekDidanai($tagihanEscrowService, $klien, $klienProfile->id, $freelancerProfile->id, self::HARGA_LANJUTKAN),
            $klien,
            $admin,
            KategoriKendala::KOMUNIKASI,
            'Freelancer jarang membalas diskusi proyek sehingga revisi desain tertunda beberapa hari.',
            KeputusanKendala::LANJUTKAN_PROYEK,
            'Freelancer sudah menanggapi dan menyepakati jadwal revisi baru. Proyek dilanjutkan.'
        );

        // 3. Laporan diputuskan Kembalikan Dana.
        $this->laporanDiputuskan(
            $laporanKendalaService,
            $this->proyekDidanai($tagihanEscrowService, $klien, $klienProfile->id, $freelancerProfile->id, self::HARGA_KEMBALIKAN),
            $klien,
            $admin,
            KategoriKendala::KETIDAKSESUAIAN_LINGKUP,
            'Hasil kerja yang dikirim tidak sesuai lingkup proyek yang disepakati pada lamaran.',
            KeputusanKendala::KEMBALIKAN_DANA,
            'Hasil kerja terbukti di luar lingkup kesepakatan. Proyek dihentikan dan dana dikembalikan ke Klien.'
        );
    }

    /**
     * Proyek demo yang ditagih dan disetor lewat service M6-03 sehingga berstatus Berjalan.
     * Dikenali dari pasangan profil + harga agar tetap idempoten setelah status berubah.
     */
    private function proyekDidanai(
        TagihanEscrowService $tagihanEscrowService,
        User $klien,
        int $klienProfileId,
        int $freelancerProfileId,
        string $harga
    ): Proyek {
        $proyek = Proyek::query()->firstOrCreate(
            [
                'klien_profile_id' => $klienProfileId,
                'freelancer_profile_id' => $freelancerProfileId,
                'harga_disepakati' => $harga,
            ],
            ['status' => StatusProyek::MENUNGGU_PENDANAAN]
        );

        if ($proyek->status === StatusProyek::MENUNGGU_PENDANAAN) {
            $invoice = $tagihanEscrowService->terbitkanTagihan($proyek->id, $klien->id);

            if ($invoice->status === StatusInvoice::BELUM_DIBAYAR && ! $invoice->lewatJatuhTempo()) {
                $tagihanEscrowService->setor($klien, $invoice);
            }
        }

        return $proyek->refresh();
    }

    /**
     * Membuat, memproses, dan memutuskan laporan bila proyek belum pernah dilaporkan.
     */
    private function laporanDiputuskan(
        LaporanKendalaService $laporanKendalaService,
        Proyek $proyek,
        User $klien,
        User $admin,
        KategoriKendala $kategori,
        string $deskripsi,
        KeputusanKendala $keputusan,
        string $tanggapan
    ): void {
        if (! $this->dapatDilaporkan($proyek)) {
            return;
        }

        $laporan = $laporanKendalaService->buat($klien, $proyek->id, $kategori, $deskripsi);
        $laporanKendalaService->proses($admin, $laporan);
        $laporanKendalaService->putuskan($admin, $laporan, $keputusan, $tanggapan);
    }

    /**
     * Proyek Berjalan yang belum pernah memiliki laporan (menjaga seeder idempoten).
     */
    private function dapatDilaporkan(Proyek $proyek): bool
    {
        return $proyek->status === StatusProyek::BERJALAN
            && ! LaporanKendala::query()->where('proyek_id', $proyek->id)->exists();
    }
}
