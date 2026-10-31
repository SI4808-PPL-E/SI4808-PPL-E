<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Lowongan\Enums\ModeLowongan;
use App\Modules\Lowongan\Enums\StatusLowongan;
use App\Modules\Lowongan\Models\KategoriKeahlian;
use App\Modules\Lowongan\Models\Lowongan;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Shared\Enums\Role;
use Carbon\Carbon;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PbiM301BuatLowonganTest extends TestCase
{
    use RefreshDatabase;

    private User $klienUser;

    private KlienProfile $klienProfile;

    private User $freelancerUser;

    private KategoriKeahlian $kategori;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutMiddleware(ValidateCsrfToken::class);

        $this->kategori = KategoriKeahlian::create([
            'nama' => 'UI/UX Design',
            'aktif' => true,
        ]);

        $this->klienUser = User::factory()->create([
            'role' => Role::KLIEN,
        ]);

        $this->klienProfile = KlienProfile::create([
            'user_id' => $this->klienUser->id,
            'nama_organisasi' => 'Kopi Kenangan Senja',
            'jenis' => 'UMKM',
            'alamat' => 'Malang',
        ]);

        $this->freelancerUser = User::factory()->create([
            'role' => Role::FREELANCER,
        ]);
    }

    public function test_tamu_diarahkan_ke_login(): void
    {
        $response = $this->get(route('lowongan.create'));
        $response->assertRedirect(route('login'));
    }

    public function test_freelancer_ditolak_akses_halaman_buat_lowongan(): void
    {
        $response = $this->actingAs($this->freelancerUser)->get(route('lowongan.create'));
        $response->assertStatus(403);
    }

    public function test_klien_bisa_mengakses_halaman_buat_lowongan(): void
    {
        $response = $this->actingAs($this->klienUser)->get(route('lowongan.create'));
        $response->assertStatus(200);
    }

    public function test_klien_berhasil_menyimpan_draf_lowongan(): void
    {
        $payload = [
            'mode' => 'Freelance',
            'kategori_id' => $this->kategori->id,
            'judul' => 'Draf Redesain Web UMKM',
            'deskripsi' => 'Deskripsi pekerjaan draf yang masih perlu dilengkapi.',
            'anggaran_min' => '500000',
            'anggaran_maks' => '1000000',
            'tenggat' => Carbon::now()->addDays(5)->format('Y-m-d'),
            'action' => 'draf',
        ];

        $response = $this->actingAs($this->klienUser)
            ->post(route('lowongan.store'), $payload);

        $response->assertRedirect(route('lowongan.create'));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('lowongan', [
            'klien_profile_id' => $this->klienProfile->id,
            'judul' => 'Draf Redesain Web UMKM',
            'status' => StatusLowongan::DRAF->value,
            'waktu_terbit' => null,
        ]);

        $this->assertDatabaseHas('log_aktivitas', [
            'user_id' => $this->klienUser->id,
            'aksi' => 'menyimpan_draf_lowongan',
        ]);
    }

    public function test_klien_berhasil_menerbitkan_lowongan_aktif(): void
    {
        $payload = [
            'mode' => 'Karier',
            'kategori_id' => $this->kategori->id,
            'judul' => 'Lowongan Magang Web Developer',
            'deskripsi' => 'Deskripsi lowongan magang posisi front-end react.',
            'anggaran_min' => '1000000',
            'anggaran_maks' => '2500000',
            'tenggat' => Carbon::now()->addDays(10)->format('Y-m-d'),
            'action' => 'publish',
        ];

        $response = $this->actingAs($this->klienUser)
            ->post(route('lowongan.store'), $payload);

        $response->assertRedirect(route('lowongan.create'));
        $response->assertSessionHas('success');

        $lowongan = Lowongan::where('judul', 'Lowongan Magang Web Developer')->first();
        $this->assertNotNull($lowongan);
        $this->assertEquals(StatusLowongan::AKTIF, $lowongan->status);
        $this->assertEquals(ModeLowongan::KARIER, $lowongan->mode);
        $this->assertNotNull($lowongan->waktu_terbit);

        $this->assertDatabaseHas('log_aktivitas', [
            'user_id' => $this->klienUser->id,
            'aksi' => 'menerbitkan_lowongan',
        ]);
    }

    public function test_validasi_gagal_jika_tenggat_waktu_lampau(): void
    {
        $payload = [
            'mode' => 'Freelance',
            'kategori_id' => $this->kategori->id,
            'judul' => 'Lowongan Kadaluarsa',
            'deskripsi' => 'Deskripsi pekerjaan dengan tanggal lampau.',
            'anggaran_min' => '500000',
            'anggaran_maks' => '1000000',
            'tenggat' => Carbon::yesterday()->format('Y-m-d'),
            'action' => 'publish',
        ];

        $response = $this->actingAs($this->klienUser)
            ->post(route('lowongan.store'), $payload);

        $response->assertSessionHasErrors(['tenggat']);
    }

    public function test_validasi_gagal_jika_anggaran_maks_lebih_kecil_dari_min(): void
    {
        $payload = [
            'mode' => 'Freelance',
            'kategori_id' => $this->kategori->id,
            'judul' => 'Lowongan Anggaran Salah',
            'deskripsi' => 'Deskripsi pekerjaan dengan anggaran tidak valid.',
            'anggaran_min' => '2000000',
            'anggaran_maks' => '1000000',
            'tenggat' => Carbon::now()->addDays(7)->format('Y-m-d'),
            'action' => 'publish',
        ];

        $response = $this->actingAs($this->klienUser)
            ->post(route('lowongan.store'), $payload);

        $response->assertSessionHasErrors(['anggaran_maks']);
    }
}
