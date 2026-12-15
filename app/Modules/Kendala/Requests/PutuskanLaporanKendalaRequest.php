<?php

declare(strict_types=1);

namespace App\Modules\Kendala\Requests;

use App\Modules\Kendala\Enums\KeputusanKendala;
use App\Modules\Kendala\Models\LaporanKendala;
use App\Modules\Kendala\Services\LaporanKendalaService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * PBI-M6-05 — Admin memutuskan laporan (UC-32): Kembalikan Dana, Lanjutkan Proyek, atau
 * Bagi Dana (revisi). Tanggapan wajib untuk semua keputusan (4a); LaporanKendalaService
 * memeriksa ulang aturan yang sama beserta syarat porsi Bagi Dana.
 */
class PutuskanLaporanKendalaRequest extends FormRequest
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
            'keputusan' => ['required', Rule::enum(KeputusanKendala::class)],
            'tanggapan_admin' => ['required', 'string', 'min:'.LaporanKendalaService::MIN_PANJANG_TANGGAPAN, 'max:2000'],
            'konfirmasi' => ['required', 'accepted'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        $minimal = 'Tanggapan keputusan wajib diisi minimal '.LaporanKendalaService::MIN_PANJANG_TANGGAPAN.' karakter.';

        return [
            'keputusan.required' => 'Keputusan wajib dipilih.',
            'keputusan.enum' => 'Keputusan tidak valid.',
            'tanggapan_admin.required' => $minimal,
            'tanggapan_admin.string' => 'Tanggapan keputusan tidak valid.',
            'tanggapan_admin.min' => $minimal,
            'tanggapan_admin.max' => 'Tanggapan keputusan maksimal 2000 karakter.',
            'konfirmasi.required' => 'Konfirmasi keputusan wajib disetujui.',
            'konfirmasi.accepted' => 'Konfirmasi keputusan wajib disetujui.',
        ];
    }
}
