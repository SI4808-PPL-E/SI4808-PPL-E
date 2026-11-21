<?php

declare(strict_types=1);

namespace Tests\Feature\Profil;

use App\Models\User;
use App\Modules\Lowongan\Enums\ModeLowongan;
use App\Modules\Lowongan\Enums\StatusLowongan;
use App\Modules\Lowongan\Models\KategoriKeahlian;
use App\Modules\Lowongan\Models\Lowongan;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use App\Modules\Ulasan\Models\Ulasan;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class KlienPublicProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_view_klien_public_profile(): void
    {
        $klienUser = User::factory()->create(['role' => Role::KLIEN]);
        $klienProfile = KlienProfile::create([
            'user_id' => $klienUser->id,
            'nama_organisasi' => 'Studio Nusantara',
            'jenis' => 'UMKM',
            'alamat' => 'Bandung',
        ]);

        $this->get(route('klien-profile.show', $klienProfile))
            ->assertRedirect(route('login'));
    }

    public function test_authenticated_freelancer_can_view_klien_public_profile_with_stats_and_active_jobs_only(): void
    {
        $klienUser = User::factory()->create(['role' => Role::KLIEN, 'name' => 'Rina Pemilik']);
        $klienProfile = KlienProfile::create([
            'user_id' => $klienUser->id,
            'nama_organisasi' => 'Feel Love Studio',
            'jenis' => 'Agensi Kreatif',
            'alamat' => 'Jakarta Selatan',
        ]);

        $freelancerUser = User::factory()->create(['role' => Role::FREELANCER, 'name' => 'Galih Dev']);
        $freelancerProfile = FreelancerProfile::create([
            'user_id' => $freelancerUser->id,
            'status_verifikasi' => 'Terverifikasi',
            'bio' => 'Fullstack developer',
        ]);

        $kategori = KategoriKeahlian::create(['nama' => 'Web Development', 'aktif' => true]);

        Lowongan::create([
            'klien_profile_id' => $klienProfile->id,
            'kategori_id' => $kategori->id,
            'mode' => ModeLowongan::FREELANCE,
            'judul' => 'Landing Page UMKM',
            'deskripsi' => 'Bangun landing page modern.',
            'anggaran_min' => 1500000,
            'anggaran_maks' => 2500000,
            'tenggat' => now()->addDays(14),
            'status' => StatusLowongan::AKTIF,
            'waktu_terbit' => now(),
        ]);

        Lowongan::create([
            'klien_profile_id' => $klienProfile->id,
            'kategori_id' => $kategori->id,
            'mode' => ModeLowongan::FREELANCE,
            'judul' => 'Lowongan Draf Rahasia',
            'deskripsi' => 'Tidak boleh tampil di profil publik.',
            'anggaran_min' => 500000,
            'anggaran_maks' => 1000000,
            'tenggat' => now()->addDays(10),
            'status' => StatusLowongan::DRAF,
        ]);

        $proyek = Proyek::create([
            'klien_profile_id' => $klienProfile->id,
            'freelancer_profile_id' => $freelancerProfile->id,
            'status' => StatusProyek::SELESAI,
            'tgl_mulai' => now()->subDays(14),
            'tgl_selesai' => now()->subDays(2),
            'harga_disepakati' => 3000000,
        ]);

        Ulasan::create([
            'proyek_id' => $proyek->id,
            'pemberi_id' => $freelancerUser->id,
            'penerima_id' => $klienUser->id,
            'rating' => 5,
            'komentar' => 'Komunikasi jelas dan pembayaran tepat waktu.',
        ]);

        $this->actingAs($freelancerUser)
            ->get(route('klien-profile.show', $klienProfile))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('profil/klien/show')
                ->where('klien.nama_organisasi', 'Feel Love Studio')
                ->where('klien.jenis', 'Agensi Kreatif')
                ->where('stats.total_lowongan', 2)
                ->where('stats.lowongan_aktif_count', 1)
                ->where('stats.proyek_selesai_count', 1)
                ->where('stats.rating_avg', 5)
                ->where('stats.rating_count', 1)
                ->has('lowongan_aktif', 1)
                ->where('lowongan_aktif.0.judul', 'Landing Page UMKM')
                ->has('proyek_selesai', 1)
                ->has('ulasan', 1)
                ->where('ulasan.0.pemberi_nama', 'Galih Dev')
            );
    }

    public function test_freelancer_dashboard_returns_my_stats_and_klien_profile_id_in_job_feed(): void
    {
        $klienUser = User::factory()->create(['role' => Role::KLIEN]);
        $klienProfile = KlienProfile::create([
            'user_id' => $klienUser->id,
            'nama_organisasi' => 'Kopi Kita',
            'jenis' => 'UMKM',
            'alamat' => 'Yogyakarta',
        ]);

        $freelancerUser = User::factory()->create(['role' => Role::FREELANCER]);
        $freelancerProfile = FreelancerProfile::create([
            'user_id' => $freelancerUser->id,
            'status_verifikasi' => 'Terverifikasi',
        ]);

        $kategori = KategoriKeahlian::create(['nama' => 'Desain', 'aktif' => true]);

        Lowongan::create([
            'klien_profile_id' => $klienProfile->id,
            'kategori_id' => $kategori->id,
            'mode' => ModeLowongan::FREELANCE,
            'judul' => 'Desain Kemasan Kopi',
            'deskripsi' => 'Desain kemasan pouch 250g.',
            'anggaran_min' => 1000000,
            'anggaran_maks' => 1500000,
            'tenggat' => now()->addDays(7),
            'status' => StatusLowongan::AKTIF,
            'waktu_terbit' => now(),
        ]);

        $proyek = Proyek::create([
            'klien_profile_id' => $klienProfile->id,
            'freelancer_profile_id' => $freelancerProfile->id,
            'status' => StatusProyek::SELESAI,
            'tgl_mulai' => now()->subDays(10),
            'tgl_selesai' => now()->subDay(),
            'harga_disepakati' => 2000000,
        ]);

        Ulasan::create([
            'proyek_id' => $proyek->id,
            'pemberi_id' => $klienUser->id,
            'penerima_id' => $freelancerUser->id,
            'rating' => 5,
            'komentar' => 'Hasil sangat memuaskan.',
        ]);

        $this->actingAs($freelancerUser)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('summary.my_stats.proyek_selesai_count', 1)
                ->where('summary.my_stats.total_nilai_proyek_selesai', 2000000)
                ->where('summary.my_stats.rating_avg', 5)
                ->where('summary.my_stats.rating_count', 1)
                ->where('lowongan_feed.0.klien_profile_id', $klienProfile->id)
            );
    }

    public function test_nonexistent_klien_profile_returns_404(): void
    {
        $freelancerUser = User::factory()->create(['role' => Role::FREELANCER]);

        $this->actingAs($freelancerUser)
            ->get('/profil/klien/999999')
            ->assertNotFound();
    }
}
