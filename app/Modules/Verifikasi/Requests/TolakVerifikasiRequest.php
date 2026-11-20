<?php

declare(strict_types=1);

namespace App\Modules\Verifikasi\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TolakVerifikasiRequest extends FormRequest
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
            'alasan' => ['required', 'string', 'min:10', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'alasan.required' => 'Alasan penolakan wajib diisi.',
            'alasan.min' => 'Alasan penolakan minimal 10 karakter agar freelancer tahu bagian yang harus diperbaiki.',
        ];
    }
}
