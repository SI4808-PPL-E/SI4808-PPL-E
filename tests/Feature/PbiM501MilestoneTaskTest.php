<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Enums\StatusTask;
use App\Modules\Proyek\Models\Milestone;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class PbiM501MilestoneTaskTest extends TestCase
{
    use RefreshDatabase;

    private User $klienUser;

    private KlienProfile $klienProfile;

    private User $freelancerUser;

    private FreelancerProfile $freelancerProfile;

    private User $otherUser;

    private Proyek $proyekBerjalan;

    protected function setUp(): void
    {
        parent::setUp();

        // 1. Klien
        $this->klienUser = User::factory()->create(['role' => Role::KLIEN]);
        $this->klienProfile = KlienProfile::create([
            'user_id' => $this->klienUser->id,
            'nama_organisasi' => 'Toko Roti Lestari',
            'jenis' => 'UMKM',
            'alamat' => 'Jl. Malioboro No. 12',
        ]);

        // 2. Freelancer
        $this->freelancerUser = User::factory()->create(['role' => Role::FREELANCER]);
        $this->freelancerProfile = FreelancerProfile::create([
            'user_id' => $this->freelancerUser->id,
            'bio' => 'UI/UX Designer',
            'total_bulan_pengalaman' => 18,
        ]);

        // 3. User lain
        $this->otherUser = User::factory()->create(['role' => Role::FREELANCER]);

        // 4. Proyek Berjalan
        $this->proyekBerjalan = Proyek::create([
            'klien_profile_id' => $this->klienProfile->id,
            'freelancer_profile_id' => $this->freelancerProfile->id,
            'status' => StatusProyek::BERJALAN,
            'harga_disepakati' => '1500000.00',
            'tgl_mulai' => now(),
            'tgl_selesai' => now()->addDays(15),
        ]);
    }

    public function test_klien_pemilik_dapat_menambah_milestone(): void
    {
        $response = $this->actingAs($this->klienUser)
            ->post(route('proyek.milestone.store', $this->proyekBerjalan), [
                'judul' => 'Wireframe Desain',
                'bobot_nominal' => 500000,
                'deadline' => now()->addDays(5)->format('Y-m-d'),
            ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('milestone', [
            'proyek_id' => $this->proyekBerjalan->id,
            'judul' => 'Wireframe Desain',
            'bobot_nominal' => '500000.00',
            'status' => 'To-Do',
        ]);
    }

    public function test_policy_hanya_klien_pemilik_yang_boleh_tambah_ubah_hapus_milestone(): void
    {
        // 1. Freelancer mencoba menambah milestone -> 403
        $responseFreelancer = $this->actingAs($this->freelancerUser)
            ->post(route('proyek.milestone.store', $this->proyekBerjalan), [
                'judul' => 'Task Ilegal',
                'bobot_nominal' => 100000,
                'deadline' => now()->addDays(3)->format('Y-m-d'),
            ]);
        $responseFreelancer->assertForbidden();

        // 2. User luar mencoba menambah milestone -> 403
        $responseOther = $this->actingAs($this->otherUser)
            ->post(route('proyek.milestone.store', $this->proyekBerjalan), [
                'judul' => 'Task Orang Lain',
                'bobot_nominal' => 100000,
                'deadline' => now()->addDays(3)->format('Y-m-d'),
            ]);
        $responseOther->assertForbidden();

        // Buat milestone sah
        $milestone = Milestone::create([
            'proyek_id' => $this->proyekBerjalan->id,
            'judul' => 'Milestone Asli',
            'bobot_nominal' => '400000.00',
            'deadline' => now()->addDays(4),
            'status' => StatusTask::TODO,
        ]);

        // Freelancer mencoba update -> 403
        $this->actingAs($this->freelancerUser)
            ->put(route('proyek.milestone.update', [$this->proyekBerjalan, $milestone]), [
                'judul' => 'Ubah oleh Freelancer',
                'bobot_nominal' => 400000,
                'deadline' => now()->addDays(5)->format('Y-m-d'),
            ])->assertForbidden();

        // Freelancer mencoba hapus -> 403
        $this->actingAs($this->freelancerUser)
            ->delete(route('proyek.milestone.destroy', [$this->proyekBerjalan, $milestone]))
            ->assertForbidden();
    }

    public function test_policy_hanya_freelancer_pemilik_yang_boleh_tandai_done(): void
    {
        $milestone = Milestone::create([
            'proyek_id' => $this->proyekBerjalan->id,
            'judul' => 'Milestone Pengerjaan',
            'bobot_nominal' => '300000.00',
            'deadline' => now()->addDays(4),
            'status' => StatusTask::TODO,
        ]);

        // Klien mencoba tandai done -> 403
        $this->actingAs($this->klienUser)
            ->post(route('proyek.milestone.done', [$this->proyekBerjalan, $milestone]))
            ->assertForbidden();

        // User lain mencoba tandai done -> 403
        $this->actingAs($this->otherUser)
            ->post(route('proyek.milestone.done', [$this->proyekBerjalan, $milestone]))
            ->assertForbidden();

        // Freelancer pemilik berhasil tandai done
        $response = $this->actingAs($this->freelancerUser)
            ->post(route('proyek.milestone.done', [$this->proyekBerjalan, $milestone]));

        $response->assertRedirect();
        $this->assertSame(StatusTask::DONE, $milestone->fresh()->status);
    }

    public function test_freelancer_bisa_tandai_done_dari_status_perlu_perbaikan(): void
    {
        $milestone = Milestone::create([
            'proyek_id' => $this->proyekBerjalan->id,
            'judul' => 'Milestone Revisi',
            'bobot_nominal' => '300000.00',
            'deadline' => now()->addDays(4),
            'status' => StatusTask::PERLU_PERBAIKAN,
        ]);

        $this->actingAs($this->freelancerUser)
            ->post(route('proyek.milestone.done', [$this->proyekBerjalan, $milestone]))
            ->assertRedirect();

        $this->assertSame(StatusTask::DONE, $milestone->fresh()->status);
    }

    public function test_tidak_bisa_tandai_done_jika_sudah_done(): void
    {
        $milestone = Milestone::create([
            'proyek_id' => $this->proyekBerjalan->id,
            'judul' => 'Milestone Sudah Selesai',
            'bobot_nominal' => '300000.00',
            'deadline' => now()->addDays(4),
            'status' => StatusTask::DONE,
        ]);

        $this->actingAs($this->freelancerUser)
            ->post(route('proyek.milestone.done', [$this->proyekBerjalan, $milestone]))
            ->assertSessionHasErrors(['status']);
    }

    public function test_aksi_ditolak_jika_status_proyek_bukan_berjalan(): void
    {
        $proyekMenunggu = Proyek::create([
            'klien_profile_id' => $this->klienProfile->id,
            'freelancer_profile_id' => $this->freelancerProfile->id,
            'status' => StatusProyek::MENUNGGU_PENDANAAN,
            'harga_disepakati' => '2000000.00',
        ]);

        // Coba tambah milestone pada proyek menunggu pendanaan
        $this->actingAs($this->klienUser)
            ->post(route('proyek.milestone.store', $proyekMenunggu), [
                'judul' => 'Task Ditolak',
                'bobot_nominal' => 500000,
                'deadline' => now()->addDays(5)->format('Y-m-d'),
            ])->assertSessionHasErrors(['proyek']);

        $this->assertDatabaseMissing('milestone', [
            'proyek_id' => $proyekMenunggu->id,
            'judul' => 'Task Ditolak',
        ]);
    }

    public function test_total_bobot_nominal_tidak_boleh_melebihi_harga_disepakati(): void
    {
        // Proyek harga 1.500.000. Coba masukkan milestone 1.600.000 -> gagal
        $this->actingAs($this->klienUser)
            ->post(route('proyek.milestone.store', $this->proyekBerjalan), [
                'judul' => 'Task Melebihi Anggaran',
                'bobot_nominal' => 1600000,
                'deadline' => now()->addDays(5)->format('Y-m-d'),
            ])->assertSessionHasErrors(['bobot_nominal']);

        // Masukkan task pertama 1.000.000 -> sukses
        $this->actingAs($this->klienUser)
            ->post(route('proyek.milestone.store', $this->proyekBerjalan), [
                'judul' => 'Task 1',
                'bobot_nominal' => 1000000,
                'deadline' => now()->addDays(5)->format('Y-m-d'),
            ])->assertSessionHasNoErrors();

        // Coba masukkan task kedua 600.000 (total 1.600.000 > 1.500.000) -> ditolak
        $this->actingAs($this->klienUser)
            ->post(route('proyek.milestone.store', $this->proyekBerjalan), [
                'judul' => 'Task 2 Melebihi Sisa',
                'bobot_nominal' => 600000,
                'deadline' => now()->addDays(6)->format('Y-m-d'),
            ])->assertSessionHasErrors(['bobot_nominal']);
    }

    public function test_hapus_milestone_mencatat_log_aktivitas(): void
    {
        $milestone = Milestone::create([
            'proyek_id' => $this->proyekBerjalan->id,
            'judul' => 'Milestone yang Akan Dihapus',
            'bobot_nominal' => '250000.00',
            'deadline' => now()->addDays(4),
            'status' => StatusTask::TODO,
        ]);

        $this->actingAs($this->klienUser)
            ->delete(route('proyek.milestone.destroy', [$this->proyekBerjalan, $milestone]))
            ->assertRedirect();

        $this->assertDatabaseMissing('milestone', ['id' => $milestone->id]);

        $this->assertDatabaseHas('log_aktivitas', [
            'user_id' => $this->klienUser->id,
            'aksi' => 'HAPUS_TASK_MILESTONE',
            'entitas_tipe' => Milestone::class,
            'entitas_id' => $milestone->id,
        ]);
    }

    public function test_halaman_show_proyek_eager_loading_mencegah_n_plus_1(): void
    {
        // Buat 5 milestone
        for ($i = 1; $i <= 5; $i++) {
            Milestone::create([
                'proyek_id' => $this->proyekBerjalan->id,
                'judul' => "Milestone {$i}",
                'bobot_nominal' => '100000.00',
                'deadline' => now()->addDays($i),
                'status' => StatusTask::TODO,
            ]);
        }

        // Ukur query count saat mengakses show
        DB::enableQueryLog();

        $this->actingAs($this->klienUser)
            ->get(route('proyek.show', $this->proyekBerjalan))
            ->assertOk();

        $queryCount = count(DB::getQueryLog());
        DB::disableQueryLog();

        // Query count harus tetap terukur rendah dan tidak bertambah per baris milestone (mencegah N+1)
        $this->assertLessThan(15, $queryCount);
    }
}
