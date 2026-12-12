<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\User;
use App\Modules\Kendala\Enums\KategoriKendala;
use App\Modules\Kendala\Enums\KeputusanKendala;
use App\Modules\Kendala\Enums\StatusLaporanKendala;
use App\Modules\Kendala\Models\LaporanKendala;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Factory laporan kendala untuk pengujian PBI-M6-05.
 *
 * Fixture baris saja: tidak mengubah proyek atau tagihan. Alur nyata
 * (buat, proses, putuskan) berjalan lewat LaporanKendalaService.
 *
 * @extends Factory<LaporanKendala>
 */
class LaporanKendalaFactory extends Factory
{
    protected $model = LaporanKendala::class;

    /**
     * Laporan Dilaporkan oleh Klien pemilik proyek Berjalan baru.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'proyek_id' => fn (): int => $this->proyekBerjalan()->id,
            'pelapor_id' => fn (array $atribut): int => KlienProfile::query()
                ->findOrFail(Proyek::query()->findOrFail($atribut['proyek_id'])->klien_profile_id)
                ->user_id,
            'kategori' => fake()->randomElement(KategoriKendala::cases()),
            'deskripsi' => fake()->paragraph(),
            'tanggapan_admin' => null,
            'keputusan' => null,
            'status' => StatusLaporanKendala::DILAPORKAN,
        ];
    }

    /**
     * Laporan yang sedang ditinjau Admin.
     */
    public function diproses(): static
    {
        return $this->state(fn (): array => ['status' => StatusLaporanKendala::DIPROSES]);
    }

    /**
     * Laporan yang sudah diputuskan Admin beserta tanggapannya.
     */
    public function selesai(KeputusanKendala $keputusan = KeputusanKendala::LANJUTKAN_PROYEK): static
    {
        return $this->state(fn (): array => [
            'status' => StatusLaporanKendala::SELESAI,
            'keputusan' => $keputusan,
            'tanggapan_admin' => 'Tanggapan keputusan Admin untuk pengujian.',
        ]);
    }

    /**
     * Proyek Berjalan dengan pasangan Klien dan Freelancer baru.
     */
    private function proyekBerjalan(): Proyek
    {
        $klien = User::factory()->create(['role' => Role::KLIEN]);
        $freelancer = User::factory()->create(['role' => Role::FREELANCER]);

        return Proyek::create([
            'klien_profile_id' => KlienProfile::create(['user_id' => $klien->id, 'nama_organisasi' => 'Klien Uji'])->id,
            'freelancer_profile_id' => FreelancerProfile::create(['user_id' => $freelancer->id, 'total_bulan_pengalaman' => 0])->id,
            'status' => StatusProyek::BERJALAN,
            'harga_disepakati' => '1000000.00',
            'tgl_mulai' => now(),
        ]);
    }
}
