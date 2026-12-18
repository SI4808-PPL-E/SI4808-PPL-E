<?php

declare(strict_types=1);

namespace App\Modules\Keahlian\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UnggahCvRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isFreelancer() ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'cv' => ['required', 'file', 'mimes:pdf', 'max:5120'],
        ];
    }
}
