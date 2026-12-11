<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\User;
use App\Modules\Pembayaran\Models\Dompet;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Shared\Enums\Role;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Factory dompet untuk pengujian PBI-M6-04. Saldo awal 0 sesuai aturan pembentukan dompet.
 *
 * @extends Factory<Dompet>
 */
class DompetFactory extends Factory
{
    protected $model = Dompet::class;

    /**
     * Dompet saldo 0 milik Freelancer baru.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'freelancer_profile_id' => fn (): int => FreelancerProfile::create([
                'user_id' => User::factory()->create(['role' => Role::FREELANCER])->id,
                'total_bulan_pengalaman' => 0,
            ])->id,
            'saldo' => '0.00',
        ];
    }

    /**
     * Dompet dengan saldo tertentu (fixture; produksi mengubah saldo hanya lewat DompetService).
     */
    public function bersaldo(string $saldo): static
    {
        return $this->state(fn (): array => ['saldo' => $saldo]);
    }
}
