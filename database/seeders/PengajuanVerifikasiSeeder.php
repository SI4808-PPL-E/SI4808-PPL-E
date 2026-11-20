<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Konfigurasi\Models\JenisDokumen;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Shared\Enums\Role;
use App\Modules\Verifikasi\Enums\JalurVerifikasi;
use App\Modules\Verifikasi\Enums\StatusPengajuan;
use App\Modules\Verifikasi\Models\DokumenVerifikasi;
use App\Modules\Verifikasi\Models\PengajuanVerifikasi;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Data demo untuk UAT KE-15. Tidak didaftarkan di DatabaseSeeder;
 * jalankan manual bila membutuhkan contoh antrean verifikasi.
 */
class PengajuanVerifikasiSeeder extends Seeder
{
    public function run(): void
    {
        if (PengajuanVerifikasi::query()->exists()) {
            return;
        }

        $this->call([
            TingkatPengalamanSeeder::class,
            PengaturanSistemSeeder::class,
            JenisDokumenSeeder::class,
        ]);

        $ktm = JenisDokumen::query()->where('nama', 'KTM')->first();
        $skl = JenisDokumen::query()->where('nama', 'SKL')->first();
        $sertifikat = JenisDokumen::query()->where('nama', 'Sertifikat bootcamp')->first();

        $this->buatFreelancer(
            nama: 'Rani Puspita',
            email: 'demo.rani@jobmate.test',
            totalBulan: 8,
            jalur: JalurVerifikasi::AKADEMIK,
            status: StatusPengajuan::PENDING,
            dokumen: [
                [$ktm, 'verifikasi/demo/ktm-rani.pdf', now()->addYear()->toDateString()],
                [$skl, 'verifikasi/demo/skl-rani.pdf', now()->addMonths(8)->toDateString()],
            ],
        );

        $this->buatFreelancer(
            nama: 'Bagas Pratama',
            email: 'demo.bagas@jobmate.test',
            totalBulan: 30,
            jalur: JalurVerifikasi::PROFESIONAL,
            status: StatusPengajuan::PENDING,
            dokumen: [
                [$sertifikat, 'verifikasi/demo/sertifikat-bagas.pdf', null],
            ],
        );

        $this->buatFreelancer(
            nama: 'Sinta Maharani',
            email: 'demo.sinta@jobmate.test',
            totalBulan: 18,
            jalur: JalurVerifikasi::AKADEMIK,
            status: StatusPengajuan::REJECTED,
            alasan: 'Foto KTM buram dan masa berlaku tidak terbaca. Unggah ulang dengan resolusi lebih tinggi.',
            dokumen: [
                [$ktm, 'verifikasi/demo/ktm-sinta.pdf', now()->subMonths(2)->toDateString()],
            ],
        );
    }

    /**
     * @param  list<array{0:?JenisDokumen,1:string,2:?string}>  $dokumen
     */
    private function buatFreelancer(
        string $nama,
        string $email,
        int $totalBulan,
        JalurVerifikasi $jalur,
        StatusPengajuan $status,
        array $dokumen,
        ?string $alasan = null
    ): void {
        $user = User::query()->create([
            'name' => $nama,
            'email' => $email,
            'password' => Str::random(40),
            'role' => Role::FREELANCER,
            'email_verified_at' => now(),
        ]);

        $profil = FreelancerProfile::query()->create([
            'user_id' => $user->id,
            'bio' => 'Data demo pengajuan verifikasi KE-15.',
            'jalur_verifikasi' => $jalur->value,
            'status_verifikasi' => match ($status) {
                StatusPengajuan::APPROVED => StatusPengajuan::APPROVED->value,
                StatusPengajuan::REJECTED => StatusPengajuan::REJECTED->value,
                default => 'Belum Terverifikasi',
            },
            'total_bulan_pengalaman' => $totalBulan,
        ]);

        $pengajuan = PengajuanVerifikasi::query()->create([
            'freelancer_profile_id' => $profil->id,
            'jalur' => $jalur,
            'status' => $status,
            'alasan_penolakan' => $alasan,
            'waktu_tinjau' => $status === StatusPengajuan::PENDING ? null : now()->subDay(),
        ]);

        foreach ($dokumen as [$jenis, $path, $kedaluwarsa]) {
            if (! $jenis) {
                continue;
            }

            Storage::disk('local')->put($path, $this->contohPdf($nama, $jenis->nama));

            DokumenVerifikasi::query()->create([
                'pengajuan_verifikasi_id' => $pengajuan->id,
                'jenis_dokumen_id' => $jenis->id,
                'file_path' => $path,
                'kedaluwarsa' => $kedaluwarsa,
            ]);
        }
    }

    private function contohPdf(string $nama, string $jenis): string
    {
        $teks = "Dokumen demo {$jenis} untuk {$nama}. Data uji KE-15, bukan berkas asli.";

        return "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n"
            ."2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n"
            ."3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R>>endobj\n"
            ."4 0 obj<</Length 44>>stream\nBT /F1 12 Tf 72 720 Td (".addcslashes($teks, '()\\').") Tj ET\nendstream endobj\n"
            ."trailer<</Root 1 0 R>>\n%%EOF\n";
    }
}
