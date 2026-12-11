<?php

declare(strict_types=1);

namespace App\Modules\Konfigurasi\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTingkatPengalamanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return [
            'rentang_bulan_min' => ['required', 'integer', 'min:0'],
            'rentang_bulan_max' => ['nullable', 'integer', 'min:0', 'gte:rentang_bulan_min'],
            'kuota_lamaran_harian' => ['required', 'integer', 'min:0'],
        ];
    }
}
