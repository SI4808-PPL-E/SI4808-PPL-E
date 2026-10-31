<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Models\Milestone;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Enums\StatusAkun;
use App\Modules\Shared\Enums\StatusProyek;
use App\Modules\Shared\Enums\StatusTask;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class PbiM501Seeder extends Seeder
{
    public function run(): void
    {
        // 1. Akun Klien UMKM
        $klienUser = User::firstOrCreate(
            ['email' => 'klien@jobmate.test'],
            [
                'name' => 'Budi Santoso (Klien)',
                'password' => Hash::make('password'),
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

        // 2. Akun Freelancer
        $freelancerUser = User::firstOrCreate(
            ['email' => 'freelancer@jobmate.test'],
            [
                'name' => 'Fajar Pratama',
                'password' => Hash::make('password'),
                'role' => Role::FREELANCER,
                'status' => StatusAkun::AKTIF,
            ]
        );

        $freelancerProfile = FreelancerProfile::firstOrCreate(
            ['user_id' => $freelancerUser->id],
            [
                'bio' => 'UI/UX Designer & Frontend Developer dengan pengalaman 1.5 tahun di proyek UMKM.',
                'total_bulan_pengalaman' => 18,
                'status_verifikasi' => 'Terverifikasi',
                'jalur_verifikasi' => 'Portfolio',
            ]
        );

        // 3. Proyek 1: Status Berjalan dengan 3 Task di 3 Status Berbeda
        $proyekBerjalan = Proyek::firstOrCreate(
            [
                'klien_profile_id' => $klienProfile->id,
                'freelancer_profile_id' => $freelancerProfile->id,
                'status' => StatusProyek::BERJALAN,
            ],
            [
                'harga_disepakati' => '1500000.00',
                'tgl_mulai' => Carbon::now()->subDays(5),
                'tgl_selesai' => Carbon::now()->addDays(10),
            ]
        );

        // Milestones untuk Proyek Berjalan
        if ($proyekBerjalan->milestones()->count() === 0) {
            Milestone::create([
                'proyek_id' => $proyekBerjalan->id,
                'judul' => 'Milestone 1: Wireframe UX & Alur Transaksi Kasir Toko Kelontong',
                'bobot_nominal' => '450000.00',
                'deadline' => Carbon::now()->subDays(2),
                'status' => StatusTask::DONE,
            ]);

            Milestone::create([
                'proyek_id' => $proyekBerjalan->id,
                'judul' => 'Milestone 2: Desain Visual Hi-Fi & Komponen Design System',
                'bobot_nominal' => '600000.00',
                'deadline' => Carbon::now()->addDays(3),
                'status' => StatusTask::PERLU_PERBAIKAN,
            ]);

            Milestone::create([
                'proyek_id' => $proyekBerjalan->id,
                'judul' => 'Milestone 3: Prototipe Interaktif Clickable & Serah Terima Aset Dev',
                'bobot_nominal' => '450000.00',
                'deadline' => Carbon::now()->addDays(10),
                'status' => StatusTask::TODO,
            ]);
        }

        // 4. Proyek 2: Status Menunggu Pendanaan (Untuk simulasi Locked Workspace)
        Proyek::firstOrCreate(
            [
                'klien_profile_id' => $klienProfile->id,
                'freelancer_profile_id' => $freelancerProfile->id,
                'status' => StatusProyek::MENUNGGU_PENDANAAN,
            ],
            [
                'harga_disepakati' => '2000000.00',
                'tgl_mulai' => null,
                'tgl_selesai' => null,
            ]
        );
    }
}

