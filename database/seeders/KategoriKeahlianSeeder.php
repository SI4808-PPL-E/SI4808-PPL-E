<?php

declare(strict_types=1);

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class KategoriKeahlianSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $kategoriList = [
            ['nama' => 'UI/UX & Desain Grafis', 'aktif' => true],
            ['nama' => 'Website & IT Development', 'aktif' => true],
            ['nama' => 'Branding & Desain Kemasan', 'aktif' => true],
            ['nama' => 'Penulisan Konten & Copywriting', 'aktif' => true],
            ['nama' => 'Video Editing & Animasi', 'aktif' => true],
            ['nama' => 'Digital Marketing & Social Media', 'aktif' => true],
            ['nama' => 'Mobile App Development', 'aktif' => true],
            ['nama' => 'Data Entry & Administrasi', 'aktif' => true],
            ['nama' => 'Fotografi & Videografi Produk', 'aktif' => true],
            ['nama' => 'Penerjemahan & Proofreading', 'aktif' => true],
        ];

        foreach ($kategoriList as $kategori) {
            DB::table('kategori_keahlian')->updateOrInsert(
                ['nama' => $kategori['nama']],
                [
                    'aktif' => $kategori['aktif'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );
        }
    }
}
