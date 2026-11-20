<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Modules\Konfigurasi\Models\PengaturanSistem;
use Illuminate\Database\Seeder;

class PengaturanSistemSeeder extends Seeder
{
    public function run(): void
    {
        $pengaturanAwal = [
            [
                'kunci' => 'biaya_layanan_klien_persen',
                'nilai' => '5.00',
                'tipe' => 'persentase',
                'deskripsi' => 'Keputusan PM, bukan proposal. Persentase biaya layanan Klien; perhitungan milik Modul 6.',
            ],
            [
                'kunci' => 'biaya_layanan_freelancer_persen',
                'nilai' => '5.00',
                'tipe' => 'persentase',
                'deskripsi' => 'Keputusan PM, bukan proposal. Persentase biaya layanan Freelancer; perhitungan milik Modul 6.',
            ],
            [
                'kunci' => 'batas_setoran_escrow_hari',
                'nilai' => '2',
                'tipe' => 'hari',
                'deskripsi' => 'Keputusan PM, bukan proposal. Hari kalender atau 48 jam sejak tagihan terbit; tenggat dihitung Modul 6.',
            ],
            [
                'kunci' => 'batas_konfirmasi_lamaran_hari',
                'nilai' => '2',
                'tipe' => 'hari',
                'deskripsi' => 'Keputusan PM, bukan proposal. Hari kalender atau 48 jam sejak lamaran Accepted; tenggat dihitung Modul 4.',
            ],
            [
                'kunci' => 'retensi_dokumen_hari',
                'nilai' => '180',
                'tipe' => 'hari',
                'deskripsi' => 'Keputusan PM, bukan proposal. Dihitung sejak keputusan verifikasi terakhir; penandaan untuk ditinjau/dihapus Admin, bukan penghapusan otomatis.',
            ],
        ];

        foreach ($pengaturanAwal as $pengaturan) {
            PengaturanSistem::query()->firstOrCreate(
                ['kunci' => $pengaturan['kunci']],
                $pengaturan
            );
        }
    }
}
