<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateCatatanPelamarRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isKlien() ?? false;
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'isi' => ['required', 'string'],
        ];
    }
}
