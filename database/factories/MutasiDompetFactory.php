<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Modules\Pembayaran\Enums\TipeMutasi;
use App\Modules\Pembayaran\Models\Dompet;
use App\Modules\Pembayaran\Models\MutasiDompet;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Factory mutasi dompet untuk pengujian PBI-M6-04. Hanya membuat baris riwayat;
 * tidak mengubah saldo dompet (perubahan saldo nyata lewat DompetService).
 *
 * @extends Factory<MutasiDompet>
 */
class MutasiDompetFactory extends Factory
{
    protected $model = MutasiDompet::class;

    /**
     * Mutasi kredit tanpa tagihan.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'dompet_id' => Dompet::factory(),
            'invoice_id' => null,
            'tipe' => TipeMutasi::KREDIT,
            'nominal' => '100000.00',
            'saldo_sesudah' => '100000.00',
            'keterangan' => 'Mutasi uji',
        ];
    }

    /**
     * Mutasi kredit (dana masuk).
     */
    public function kredit(): static
    {
        return $this->state(fn (): array => ['tipe' => TipeMutasi::KREDIT]);
    }

    /**
     * Mutasi debit (tarik saldo).
     */
    public function debit(): static
    {
        return $this->state(fn (): array => [
            'tipe' => TipeMutasi::DEBIT,
            'saldo_sesudah' => '0.00',
            'keterangan' => 'Tarik saldo (simulasi)',
        ]);
    }
}
