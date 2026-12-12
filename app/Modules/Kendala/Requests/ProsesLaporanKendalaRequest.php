<?php

declare(strict_types=1);

namespace App\Modules\Kendala\Requests;

use App\Modules\Kendala\Models\LaporanKendala;
use Illuminate\Foundation\Http\FormRequest;

/**
 * PBI-M6-05 — Admin mulai meninjau laporan (Dilaporkan -> Diproses).
 */
class ProsesLaporanKendalaRequest extends FormRequest
{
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
        return [
            'konfirmasi' => ['required', 'accepted'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'konfirmasi.required' => 'Konfirmasi proses laporan wajib disetujui.',
            'konfirmasi.accepted' => 'Konfirmasi proses laporan wajib disetujui.',
        ];
    }
}
