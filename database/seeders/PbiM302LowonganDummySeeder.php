<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Konfigurasi\Models\Keahlian;
use App\Modules\Lamaran\Enums\StatusLamaran;
use App\Modules\Lamaran\Models\Lamaran;
use App\Modules\Lowongan\Enums\ModeLowongan;
use App\Modules\Lowongan\Enums\StatusLowongan;
use App\Modules\Lowongan\Models\KategoriKeahlian;
use App\Modules\Lowongan\Models\Lowongan;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Enums\StatusAkun;
use Carbon\Carbon;

class PbiM302LowonganDummySeeder extends DemoSeeder
{
    /**
     * Menjalankan seeder data dummy untuk PBI-M3-02 (UC-12 & UC-36).
     */
    public function run(): void
    {
        $this->pastikanLingkunganDemo();

        // 1. Pastikan kategori keahlian tersedia
        $this->call(KategoriKeahlianSeeder::class);

        $kategoriWeb = KategoriKeahlian::where('nama', 'Website & IT Development')->first()
            ?? KategoriKeahlian::first();
        $kategoriDesain = KategoriKeahlian::where('nama', 'UI/UX & Desain Grafis')->first()
            ?? KategoriKeahlian::first();
        $kategoriBranding = KategoriKeahlian::where('nama', 'Branding & Desain Kemasan')->first()
            ?? KategoriKeahlian::first();
        $kategoriKonten = KategoriKeahlian::where('nama', 'Penulisan Konten & Copywriting')->first()
            ?? KategoriKeahlian::first();
        $kategoriVideo = KategoriKeahlian::where('nama', 'Video Editing & Animasi')->first()
            ?? KategoriKeahlian::first();

        // 2. Akun Klien UMKM
        $klienUser = User::firstOrCreate(
            ['email' => 'klien@jobmate.test'],
            [
                'name' => 'Budi Santoso (Klien UMKM)',
                'password' => $this->hashPasswordDemo(),
                'role' => Role::KLIEN,
                'status' => StatusAkun::AKTIF,
            ]
        );

        $klienProfile = KlienProfile::firstOrCreate(
            ['user_id' => $klienUser->id],
            [
                'nama_organisasi' => 'Toko Roti Lestari',
                'jenis' => 'UMKM Kuliner',
                'alamat' => 'Jl. Malioboro No. 12, Kota Yogyakarta',
            ]
        );

        // 3. Akun Freelancer 1
        $freelancerUser1 = User::firstOrCreate(
            ['email' => 'freelancer@jobmate.test'],
            [
                'name' => 'Fajar Pratama (Talenta)',
                'password' => $this->hashPasswordDemo(),
                'role' => Role::FREELANCER,
                'status' => StatusAkun::AKTIF,
            ]
        );

        $freelancerProfile1 = FreelancerProfile::firstOrCreate(
            ['user_id' => $freelancerUser1->id],
            [
                'bio' => 'Web Developer & Desainer UI/UX berpengalaman mengerjakan proyek UMKM.',
                'total_bulan_pengalaman' => 18,
                'status_verifikasi' => 'Terverifikasi',
            ]
        );

        // Akun Freelancer 2 (untuk simulasi multi-pelamar)
        $freelancerUser2 = User::firstOrCreate(
            ['email' => 'anisa.freelancer@jobmate.test'],
            [
                'name' => 'Anisa Rahmawati (Talenta)',
                'password' => $this->hashPasswordDemo(),
                'role' => Role::FREELANCER,
                'status' => StatusAkun::AKTIF,
            ]
        );

        $freelancerProfile2 = FreelancerProfile::firstOrCreate(
            ['user_id' => $freelancerUser2->id],
            [
                'bio' => 'Brand Identity & Graphic Designer fresh graduate ISI Yogyakarta.',
                'total_bulan_pengalaman' => 8,
                'status_verifikasi' => 'Terverifikasi',
            ]
        );

        // 3b. Master Keahlian & relasi skill untuk talenta dummy (PBI-M3-04)
        $masterKeahlian = [
            'Laravel',
            'React.js',
            'TypeScript',
            'UI/UX Design',
            'Figma',
            'Desain Kemasan',
            'Copywriting',
            'Video Editing',
        ];

        $keahlianMap = [];
        foreach ($masterKeahlian as $namaSkill) {
            $skill = Keahlian::firstOrCreate(
                ['nama' => $namaSkill],
                ['aktif' => true]
            );
            $keahlianMap[$namaSkill] = $skill->id;
        }

        $freelancerProfile1->keahlian()->syncWithoutDetaching([
            $keahlianMap['Laravel'],
            $keahlianMap['React.js'],
            $keahlianMap['UI/UX Design'],
        ]);

        $freelancerProfile2->keahlian()->syncWithoutDetaching([
            $keahlianMap['Figma'],
            $keahlianMap['Desain Kemasan'],
            $keahlianMap['UI/UX Design'],
        ]);

        // =====================================================================
        // DATA DUMMY LOWONGAN UNTUK PBI-M3-02
        // =====================================================================

        // KASUS 1: Lowongan Aktif (0 Pelamar)
        // Tujuan Uji: Bisa diubah rinciannya (UC-12), bisa ditutup, bisa dibatalkan, bisa digandakan (UC-36), bisa dihapus.
        Lowongan::updateOrCreate(
            [
                'klien_profile_id' => $klienProfile->id,
                'judul' => 'Pengembangan Website Toko Roti & Katalog Pemesanan Online',
            ],
            [
                'kategori_id' => $kategoriWeb->id,
                'mode' => ModeLowongan::FREELANCE,
                'deskripsi' => 'Kami membutuhkan talenta web developer untuk membangun website katalog roti bakery UMKM kami yang dilengkapi sistem keranjang pesanan WhatsApp dan form penawaran katering.',
                'anggaran_min' => '2500000.00',
                'anggaran_maks' => '4000000.00',
                'tenggat' => Carbon::now()->addDays(14)->format('Y-m-d'),
                'status' => StatusLowongan::AKTIF,
                'waktu_terbit' => Carbon::now()->subDays(2),
            ]
        );

        // KASUS 2: Lowongan Aktif (Memiliki 2 Pelamar)
        // Tujuan Uji: Membuktikan Aturan 3a (Tombol Ubah Terkunci), bisa ditutup, bisa digandakan (UC-36).
        $lowonganDenganPelamar = Lowongan::updateOrCreate(
            [
                'klien_profile_id' => $klienProfile->id,
                'judul' => 'Desain Kemasan & Branding Roti Artisan Premium',
            ],
            [
                'kategori_id' => $kategoriBranding->id,
                'mode' => ModeLowongan::FREELANCE,
                'deskripsi' => 'Redesain kemasan box roti sourdough dan label stiker toples kue kering untuk menyambut musim hari raya. Dibutuhkan desainer grafis dengan portofolio packaging yang menarik.',
                'anggaran_min' => '1500000.00',
                'anggaran_maks' => '2500000.00',
                'tenggat' => Carbon::now()->addDays(7)->format('Y-m-d'),
                'status' => StatusLowongan::AKTIF,
                'waktu_terbit' => Carbon::now()->subDays(3),
            ]
        );

        // Tambah pelamar 1
        Lamaran::updateOrCreate(
            [
                'lowongan_id' => $lowonganDenganPelamar->id,
                'freelancer_profile_id' => $freelancerProfile1->id,
            ],
            [
                'proposal' => 'Halo Pak Budi, saya tertarik mendesain kemasan roti artisan Toko Roti Lestari. Saya terbiasa membuat file cetak mockup CMYK siap produksi.',
                'penawaran_harga' => '1800000.00',
                'estimasi_hari' => 5,
                'status' => StatusLamaran::DIKIRIM,
            ]
        );

        // Tambah pelamar 2
        Lamaran::updateOrCreate(
            [
                'lowongan_id' => $lowonganDenganPelamar->id,
                'freelancer_profile_id' => $freelancerProfile2->id,
            ],
            [
                'proposal' => 'Selamat siang, berikut portofolio kemasan saya. Saya dapat menyelesaikan 3 alternatif konsep kemasan dalam 4 hari kerja.',
                'penawaran_harga' => '2200000.00',
                'estimasi_hari' => 4,
                'status' => StatusLamaran::UNDER_REVIEW,
                'waktu_tinjau' => now(),
            ]
        );

        // KASUS 3: Lowongan Draf (Belum Terbit)
        // Tujuan Uji: Bisa diedit/dilengkapi, bisa diterbitkan sekarang, opsi Gandakan TIDAK muncul (karena draf belum pernah terbit).
        Lowongan::updateOrCreate(
            [
                'klien_profile_id' => $klienProfile->id,
                'judul' => 'Draf Magang Social Media Specialist & Content Creator',
            ],
            [
                'kategori_id' => $kategoriKonten->id,
                'mode' => ModeLowongan::KARIER,
                'deskripsi' => 'Draf lowongan magang 3 bulan untuk mahasiswa semester akhir atau fresh graduate. Tugas utama menyusun konten kalender Instagram, TikTok, dan reels promosi toko.',
                'anggaran_min' => '1200000.00',
                'anggaran_maks' => '1800000.00',
                'tenggat' => Carbon::now()->addDays(20)->format('Y-m-d'),
                'status' => StatusLowongan::DRAF,
                'waktu_terbit' => null,
            ]
        );

        // KASUS 4: Lowongan Ditutup (Pernah Terbit)
        // Tujuan Uji: Membuktikan Penggandaan Lowongan (UC-36 Gandakan ke Draf Baru) dari status ditutup.
        $lowonganDitutup = Lowongan::updateOrCreate(
            [
                'klien_profile_id' => $klienProfile->id,
                'judul' => 'Pembuatan Video Pendek Promosi Menu Sarapan Roti Bakar',
            ],
            [
                'kategori_id' => $kategoriVideo->id,
                'mode' => ModeLowongan::FREELANCE,
                'deskripsi' => 'Pengambilan video reels dan TikTok 30 detik untuk menu sarapan roti bakar keju leleh. Lowongan ini sudah selesai masa pendaftarannya.',
                'anggaran_min' => '800000.00',
                'anggaran_maks' => '1500000.00',
                'tenggat' => Carbon::now()->subDays(2)->format('Y-m-d'),
                'status' => StatusLowongan::DITUTUP,
                'waktu_terbit' => Carbon::now()->subDays(15),
            ]
        );

        Lamaran::updateOrCreate(
            [
                'lowongan_id' => $lowonganDitutup->id,
                'freelancer_profile_id' => $freelancerProfile1->id,
            ],
            [
                'proposal' => 'Portofolio videografi kuliner saya terlampir.',
                'penawaran_harga' => '1200000.00',
                'estimasi_hari' => 3,
                'status' => StatusLamaran::DITUTUP,
            ]
        );

        // KASUS 5: Lowongan yang Sudah Menjadi Proyek Berjalan
        // Tujuan Uji: Membuktikan Aturan 5b (Tombol Hapus dinonaktifkan dan dilarang dihapus demi integritas proyek).
        $lowonganJadiProyek = Lowongan::updateOrCreate(
            [
                'klien_profile_id' => $klienProfile->id,
                'judul' => 'Integrasi Sistem Kasir & Inventaris Bahan Baku Roti',
            ],
            [
                'kategori_id' => $kategoriWeb->id,
                'mode' => ModeLowongan::FREELANCE,
                'deskripsi' => 'Lowongan pembuatan modul kasir tablet dan integrasi pencatatan stok tepung serta mentega harian.',
                'anggaran_min' => '1500000.00',
                'anggaran_maks' => '1500000.00',
                'tenggat' => Carbon::now()->subDays(5)->format('Y-m-d'),
                'status' => StatusLowongan::AKTIF,
                'waktu_terbit' => Carbon::now()->subDays(20),
            ]
        );

        $lamaranProyek = Lamaran::updateOrCreate(
            [
                'lowongan_id' => $lowonganJadiProyek->id,
                'freelancer_profile_id' => $freelancerProfile1->id,
            ],
            [
                'proposal' => 'Siap mengerjakan integrasi modul stok dan kasir.',
                'penawaran_harga' => '1500000.00',
                'estimasi_hari' => 14,
                'status' => StatusLamaran::ACCEPTED,
                'waktu_konfirmasi' => now(),
            ]
        );

        // Kaitkan lamaran ke record proyek
        Proyek::updateOrCreate(
            [
                'lamaran_id' => $lamaranProyek->id,
            ],
            [
                'klien_profile_id' => $klienProfile->id,
                'freelancer_profile_id' => $freelancerProfile1->id,
                'status' => StatusProyek::BERJALAN,
                'harga_disepakati' => '1500000.00',
                'tgl_mulai' => Carbon::now()->subDays(3),
                'tgl_selesai' => Carbon::now()->addDays(11),
            ]
        );

        // KASUS 6: Lowongan Dibatalkan
        // Tujuan Uji: Membuktikan status Dibatalkan dan kemampuan digandakan ke draf baru.
        Lowongan::updateOrCreate(
            [
                'klien_profile_id' => $klienProfile->id,
                'judul' => 'Pemasangan Iklan Billboard & Brosur Cetak Jalanan (Dibatalkan)',
            ],
            [
                'kategori_id' => $kategoriDesain->id,
                'mode' => ModeLowongan::FREELANCE,
                'deskripsi' => 'Rencana awal kampanye brosur fisik yang dialihkan fokusnya ke kanal digital.',
                'anggaran_min' => '500000.00',
                'anggaran_maks' => '1000000.00',
                'tenggat' => Carbon::now()->addDays(3)->format('Y-m-d'),
                'status' => StatusLowongan::DIBATALKAN,
                'waktu_terbit' => Carbon::now()->subDays(6),
            ]
        );

        // KASUS 7: Lowongan Aktif Mode Karier (0 Pelamar)
        // Tujuan Uji: Memastikan filter Mode Karier pada penelusuran lowongan (/lowongan) menampilkan hasil aktif.
        Lowongan::updateOrCreate(
            [
                'klien_profile_id' => $klienProfile->id,
                'judul' => 'Magang Junior Fullstack Web Developer (Mode Karier)',
            ],
            [
                'kategori_id' => $kategoriWeb->id,
                'mode' => ModeLowongan::KARIER,
                'deskripsi' => 'Program magang terstruktur 3 bulan untuk mahasiswa tingkat akhir atau fresh graduate. Fokus membantu pengembangan portal pemesanan online dan dashboard inventaris UMKM.',
                'anggaran_min' => '1800000.00',
                'anggaran_maks' => '2500000.00',
                'tenggat' => Carbon::now()->addDays(21)->format('Y-m-d'),
                'status' => StatusLowongan::AKTIF,
                'waktu_terbit' => Carbon::now()->subDay(),
            ]
        );
    }
}
