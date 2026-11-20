<?php

declare(strict_types=1);

namespace App\Modules\Verifikasi\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SetujuiVerifikasiRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'tingkat_id' => ['required', 'integer', 'exists:tingkat_pengalaman,id'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'tingkat_id.required' => 'Tingkat pengalaman wajib dipilih sebelum menyetujui pengajuan.',
            'tingkat_id.exists' => 'Tingkat pengalaman yang dipilih tidak tersedia.',
        ];
    }
}
