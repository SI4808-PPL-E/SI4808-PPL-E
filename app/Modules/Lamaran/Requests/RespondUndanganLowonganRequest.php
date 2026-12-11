<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RespondUndanganLowonganRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isFreelancer() ?? false;
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'alasan_tolak' => ['nullable', 'string', 'max:500'],
        ];
    }
}
