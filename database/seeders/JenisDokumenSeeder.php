<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Modules\Konfigurasi\Models\JenisDokumen;
use Illuminate\Database\Seeder;

class JenisDokumenSeeder extends Seeder
{
    public function run(): void
    {
        $jenisDokumen = [
            ['nama' => 'KTM', 'jalur' => 'akademik', 'wajib' => false, 'kelompok_alternatif' => 'akademik_identitas'],
            ['nama' => 'SKL', 'jalur' => 'akademik', 'wajib' => false, 'kelompok_alternatif' => 'akademik_identitas'],
            ['nama' => 'Ijazah', 'jalur' => 'akademik', 'wajib' => false, 'kelompok_alternatif' => 'akademik_identitas'],
            ['nama' => 'Sertifikat bootcamp', 'jalur' => 'profesional', 'wajib' => false, 'kelompok_alternatif' => 'profesional_bukti'],
            ['nama' => 'Portofolio awal', 'jalur' => 'profesional', 'wajib' => false, 'kelompok_alternatif' => 'profesional_bukti'],
        ];

        foreach ($jenisDokumen as $jenis) {
            JenisDokumen::query()->firstOrCreate(
                ['jalur' => $jenis['jalur'], 'nama' => $jenis['nama']],
                [...$jenis, 'aktif' => true]
            );
        }
    }
}
