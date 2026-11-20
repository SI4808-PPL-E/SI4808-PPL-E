<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Modules\Profil\Models\TingkatPengalaman;
use Illuminate\Database\Seeder;

class TingkatPengalamanSeeder extends Seeder
{
    public function run(): void
    {
        $tingkat = [
            ['nama' => 'Pemula', 'rentang_bulan_min' => 0, 'rentang_bulan_max' => 12, 'kuota_lamaran_harian' => 10],
            ['nama' => 'Menengah', 'rentang_bulan_min' => 13, 'rentang_bulan_max' => 24, 'kuota_lamaran_harian' => 5],
            ['nama' => 'Lanjutan', 'rentang_bulan_min' => 25, 'rentang_bulan_max' => null, 'kuota_lamaran_harian' => 2],
        ];

        foreach ($tingkat as $baris) {
            TingkatPengalaman::query()->firstOrCreate(
                ['nama' => $baris['nama']],
                $baris
            );
        }
    }
}
