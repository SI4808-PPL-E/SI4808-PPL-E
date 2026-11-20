<?php

declare(strict_types=1);

namespace App\Modules\Verifikasi\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexDokumenRequest extends FormRequest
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
            'kategori' => ['nullable', Rule::in(['aktif', 'kedaluwarsa', 'tidak_valid', 'lewat_retensi'])],
        ];
    }
}
