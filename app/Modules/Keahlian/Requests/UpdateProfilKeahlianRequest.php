<?php

declare(strict_types=1);

namespace App\Modules\Keahlian\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProfilKeahlianRequest extends FormRequest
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
            'keahlian_ids' => ['present', 'array', 'max:15'],
            'keahlian_ids.*' => ['required', 'integer', 'distinct', Rule::exists('keahlian', 'id')],
        ];
    }
}
