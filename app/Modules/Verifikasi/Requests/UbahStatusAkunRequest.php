<?php

declare(strict_types=1);

namespace App\Modules\Verifikasi\Requests;

use App\Modules\Shared\Enums\StatusAkun;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UbahStatusAkunRequest extends FormRequest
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
            'status' => ['required', Rule::enum(StatusAkun::class)],
            'alasan' => [
                'nullable',
                'required_if:status,'.StatusAkun::NONAKTIF->value,
                'string',
                'min:5',
                'max:500',
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'status.required' => 'Status akun wajib dipilih.',
            'alasan.required_if' => 'Alasan wajib diisi saat menonaktifkan akun.',
            'alasan.min' => 'Alasan penonaktifan minimal 5 karakter.',
        ];
    }
}
