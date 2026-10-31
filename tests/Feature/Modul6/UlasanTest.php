<?php

declare(strict_types=1);

namespace Tests\Feature\Modul6;

use App\Models\User;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\LogAktivitas;
use App\Modules\Ulasan\Models\Ulasan;
use App\Modules\Ulasan\Services\UlasanService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class UlasanTest extends TestCase
{
    use RefreshDatabase;

    private function buatProyek(StatusProyek $status = StatusProyek::SELESAI): Proyek
    {
        $klien = User::factory()->create(['role' => Role::KLIEN]);
        $freelancer = User::factory()->create(['role' => Role::FREELANCER]);

        $klienProfile = KlienProfile::create([
            'user_id' => $klien->id,
            'nama_organisasi' => 'Klien Uji',
            'jenis' => 'UMKM',
            'alamat' => 'Jl. Uji No. 1',
        ]);
        $freelancerProfile = FreelancerProfile::create([
            'user_id' => $freelancer->id,
            'bio' => 'Freelancer Uji',
            'total_bulan_pengalaman' => 12,
        ]);

        return Proyek::create([
            'klien_profile_id' => $klienProfile->id,
            'freelancer_profile_id' => $freelancerProfile->id,
            'status' => $status,
            'harga_disepakati' => '1500000.00',
        ]);
    }

    private function klienDari(Proyek $proyek): User
    {
        return $proyek->klienProfile->user;
    }

    private function freelancerDari(Proyek $proyek): User
    {
        return $proyek->freelancerProfile->user;
    }

    private function dataValid(array $ubah = []): array
    {
        return array_merge([
            'rating' => 5,
            'komentar' => 'Pekerjaan rapi dan tepat waktu.',
        ], $ubah);
    }

    private function kirimUlasan(User $pemberi, Proyek $proyek, array $data = []): Ulasan
    {
        $this->actingAs($pemberi)
            ->post(route('ulasan.store', $proyek), $this->dataValid($data))
            ->assertSessionHasNoErrors();

        return Ulasan::query()->where('pemberi_id', $pemberi->id)->latest('id')->firstOrFail();
    }

    public function test_klien_dapat_mengulas_freelancer_pada_proyek_selesai(): void
    {
        $proyek = $this->buatProyek();
        $klien = $this->klienDari($proyek);

        $this->actingAs($klien)
            ->post(route('ulasan.store', $proyek), $this->dataValid())
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $this->assertDatabaseHas('ulasan', [
            'proyek_id' => $proyek->id,
            'pemberi_id' => $klien->id,
            'penerima_id' => $this->freelancerDari($proyek)->id,
            'rating' => 5,
        ]);
        $this->assertDatabaseHas('log_aktivitas', ['aksi' => 'TAMBAH_ULASAN', 'user_id' => $klien->id]);
    }

    public function test_freelancer_dapat_mengulas_klien_pada_proyek_selesai(): void
    {
        $proyek = $this->buatProyek();
        $freelancer = $this->freelancerDari($proyek);

        $this->kirimUlasan($freelancer, $proyek, ['rating' => 4]);

        $this->assertDatabaseHas('ulasan', [
            'pemberi_id' => $freelancer->id,
            'penerima_id' => $this->klienDari($proyek)->id,
            'rating' => 4,
        ]);
    }

    public function test_proyek_belum_selesai_tidak_dapat_diulas(): void
    {
        $proyek = $this->buatProyek(StatusProyek::BERJALAN);

        $this->actingAs($this->klienDari($proyek))
            ->post(route('ulasan.store', $proyek), $this->dataValid())
            ->assertSessionHasErrors('ulasan');

        $this->assertDatabaseCount('ulasan', 0);
    }

    public function test_ulasan_ganda_pada_proyek_yang_sama_ditolak(): void
    {
        $proyek = $this->buatProyek();
        $klien = $this->klienDari($proyek);

        $this->kirimUlasan($klien, $proyek);

        $this->actingAs($klien)
            ->post(route('ulasan.store', $proyek), $this->dataValid(['rating' => 1]))
            ->assertSessionHasErrors('ulasan');

        $this->assertDatabaseCount('ulasan', 1);
    }

    public function test_ulasan_ganda_tetap_ditolak_setelah_dimoderasi_admin(): void
    {
        $proyek = $this->buatProyek();
        $klien = $this->klienDari($proyek);
        $ulasan = $this->kirimUlasan($klien, $proyek);

        $admin = User::factory()->create(['role' => Role::ADMIN]);
        $this->actingAs($admin)->delete(route('admin.ulasan.destroy', $ulasan))->assertRedirect();

        $this->actingAs($klien)
            ->post(route('ulasan.store', $proyek), $this->dataValid())
            ->assertSessionHasErrors('ulasan');

        $this->assertSame(1, Ulasan::withTrashed()->count());
    }

    public function test_pengguna_bukan_pihak_proyek_tidak_dapat_mengulas(): void
    {
        $proyek = $this->buatProyek();
        $orangLain = User::factory()->create(['role' => Role::KLIEN]);
        KlienProfile::create(['user_id' => $orangLain->id, 'nama_organisasi' => 'Lain']);

        $this->actingAs($orangLain)
            ->post(route('ulasan.store', $proyek), $this->dataValid())
            ->assertForbidden();

        $this->assertDatabaseCount('ulasan', 0);
    }

    public function test_admin_tidak_dapat_membuat_ulasan(): void
    {
        $proyek = $this->buatProyek();
        $admin = User::factory()->create(['role' => Role::ADMIN]);

        $this->actingAs($admin)
            ->post(route('ulasan.store', $proyek), $this->dataValid())
            ->assertForbidden();

        $this->assertDatabaseCount('ulasan', 0);
    }

    public function test_rating_di_luar_rentang_dan_komentar_kosong_ditolak(): void
    {
        $proyek = $this->buatProyek();
        $klien = $this->klienDari($proyek);

        foreach ([0, 6, 3.5, 'lima'] as $rating) {
            $this->actingAs($klien)
                ->post(route('ulasan.store', $proyek), $this->dataValid(['rating' => $rating]))
                ->assertSessionHasErrors('rating');
        }

        $this->actingAs($klien)
            ->post(route('ulasan.store', $proyek), $this->dataValid(['komentar' => '']))
            ->assertSessionHasErrors('komentar');

        $this->assertDatabaseCount('ulasan', 0);
    }

    public function test_ulasan_dapat_disunting_dalam_batas_hari(): void
    {
        $proyek = $this->buatProyek();
        $klien = $this->klienDari($proyek);
        $ulasan = $this->kirimUlasan($klien, $proyek);

        $this->travel(6)->days();

        $this->actingAs($klien)
            ->put(route('ulasan.update', $ulasan), ['rating' => 3, 'komentar' => 'Ada revisi kecil.'])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $this->assertSame(3, $ulasan->fresh()->rating);

        $log = LogAktivitas::query()->where('aksi', 'UBAH_ULASAN')->firstOrFail();
        $this->assertSame(5, $log->data_lama['rating']);
        $this->assertSame(3, $log->data_baru['rating']);
    }

    public function test_ulasan_tidak_dapat_disunting_setelah_7_hari(): void
    {
        $proyek = $this->buatProyek();
        $klien = $this->klienDari($proyek);
        $ulasan = $this->kirimUlasan($klien, $proyek);

        $this->travel(8)->days();

        $this->actingAs($klien)
            ->put(route('ulasan.update', $ulasan), ['rating' => 1, 'komentar' => 'Diubah.'])
            ->assertSessionHasErrors('ulasan');

        $this->assertSame(5, $ulasan->fresh()->rating);
    }

    public function test_batas_sunting_dibaca_dari_konfigurasi(): void
    {
        config(['modul6.ulasan.batas_sunting_hari' => 3]);

        $proyek = $this->buatProyek();
        $klien = $this->klienDari($proyek);
        $ulasan = $this->kirimUlasan($klien, $proyek);

        $this->travel(4)->days();

        $this->actingAs($klien)
            ->put(route('ulasan.update', $ulasan), ['rating' => 2, 'komentar' => 'Diubah.'])
            ->assertSessionHasErrors('ulasan');
    }

    public function test_pengguna_lain_tidak_dapat_menyunting_ulasan_orang_lain(): void
    {
        $proyek = $this->buatProyek();
        $ulasan = $this->kirimUlasan($this->klienDari($proyek), $proyek);

        $this->actingAs($this->freelancerDari($proyek))
            ->put(route('ulasan.update', $ulasan), ['rating' => 1, 'komentar' => 'Coba ubah.'])
            ->assertForbidden();

        $this->assertSame(5, $ulasan->fresh()->rating);
    }

    public function test_admin_dapat_menghapus_ulasan_dengan_soft_delete(): void
    {
        $proyek = $this->buatProyek();
        $ulasan = $this->kirimUlasan($this->klienDari($proyek), $proyek);
        $admin = User::factory()->create(['role' => Role::ADMIN]);

        $this->actingAs($admin)
            ->delete(route('admin.ulasan.destroy', $ulasan))
            ->assertRedirect();

        $this->assertSoftDeleted('ulasan', ['id' => $ulasan->id]);
        $this->assertDatabaseHas('log_aktivitas', ['aksi' => 'HAPUS_ULASAN', 'user_id' => $admin->id]);
    }

    public function test_selain_admin_tidak_dapat_memoderasi_ulasan(): void
    {
        $proyek = $this->buatProyek();
        $ulasan = $this->kirimUlasan($this->klienDari($proyek), $proyek);
        $freelancer = $this->freelancerDari($proyek);

        $this->actingAs($freelancer)->get(route('admin.ulasan.index'))->assertForbidden();
        $this->actingAs($freelancer)->delete(route('admin.ulasan.destroy', $ulasan))->assertForbidden();

        $this->assertNotSoftDeleted('ulasan', ['id' => $ulasan->id]);
    }

    public function test_rata_rata_rating_dihitung_tanpa_ulasan_yang_dimoderasi(): void
    {
        $service = app(UlasanService::class);

        $proyekA = $this->buatProyek();
        $freelancer = $this->freelancerDari($proyekA);
        $this->assertSame(['rata_rata' => null, 'jumlah' => 0], $service->rataRata($freelancer->id));

        // Dua proyek lain untuk freelancer yang sama
        $proyekB = Proyek::create([...$proyekA->only(['freelancer_profile_id', 'harga_disepakati']),
            'klien_profile_id' => $this->buatProyek()->klien_profile_id, 'status' => StatusProyek::SELESAI]);
        $proyekC = Proyek::create([...$proyekA->only(['freelancer_profile_id', 'harga_disepakati']),
            'klien_profile_id' => $this->buatProyek()->klien_profile_id, 'status' => StatusProyek::SELESAI]);

        $this->kirimUlasan($this->klienDari($proyekA), $proyekA, ['rating' => 5]);
        $this->kirimUlasan($this->klienDari($proyekB), $proyekB, ['rating' => 4]);
        $ulasanC = $this->kirimUlasan($this->klienDari($proyekC), $proyekC, ['rating' => 1]);

        $this->assertSame(['rata_rata' => 3.3, 'jumlah' => 3], $service->rataRata($freelancer->id));

        $ulasanC->delete();

        $this->assertSame(['rata_rata' => 4.5, 'jumlah' => 2], $service->rataRata($freelancer->id));
    }

    public function test_halaman_ulasan_hanya_menampilkan_proyek_selesai_milik_sendiri(): void
    {
        $proyek = $this->buatProyek();
        $this->buatProyek(); // proyek Selesai milik pengguna lain
        $klien = $this->klienDari($proyek);
        Proyek::create([...$proyek->only(['klien_profile_id', 'freelancer_profile_id', 'harga_disepakati']),
            'status' => StatusProyek::BERJALAN]);

        $this->actingAs($klien)
            ->get(route('ulasan.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('ulasan/index')
                ->has('proyek', 1)
                ->where('proyek.0.id', $proyek->id)
                ->where('proyek.0.ulasan', null)
                ->where('batasHariSunting', 7));
    }
}
