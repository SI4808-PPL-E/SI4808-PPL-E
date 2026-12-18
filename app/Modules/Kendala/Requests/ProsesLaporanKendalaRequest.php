<?php

declare(strict_types=1);

namespace App\Modules\Kendala\Requests;

use App\Modules\Kendala\Models\LaporanKendala;
use App\Modules\Pembayaran\Requests\Concerns\WajibKonfirmasi;
use Illuminate\Foundation\Http\FormRequest;

/**
 * PBI-M6-05 — Admin mulai meninjau laporan (Dilaporkan -> Diproses).
 */
class ProsesLaporanKendalaRequest extends FormRequest
{
    use WajibKonfirmasi;

    /**
     * Hanya Admin (LaporanKendalaPolicy::kelola).
     */
    public function authorize(): bool
    {
        return $this->user()?->can('kelola', LaporanKendala::class) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return $this->aturanKonfirmasi();
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return $this->pesanKonfirmasi('Konfirmasi proses laporan');
    }
}
