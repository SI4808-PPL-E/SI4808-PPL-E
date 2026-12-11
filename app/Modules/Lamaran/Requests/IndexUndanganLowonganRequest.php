<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Requests;

use App\Modules\Lamaran\Enums\StatusUndanganLowongan;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexUndanganLowonganRequest extends FormRequest
{
    public function authorize(): bool
    {
        return ($this->user()?->isKlien() ?? false)
            || ($this->user()?->isFreelancer() ?? false);
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'status' => ['nullable', Rule::enum(StatusUndanganLowongan::class)],
            'lowongan_id' => ['nullable', 'integer', 'min:1'],
        ];
    }
}
