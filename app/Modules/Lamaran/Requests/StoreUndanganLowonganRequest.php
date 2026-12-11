<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreUndanganLowonganRequest extends FormRequest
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
            'lowongan_id' => ['required', 'integer', 'min:1'],
            'freelancer_profile_id' => [
                'required',
                'integer',
                Rule::exists('freelancer_profiles', 'id'),
            ],
            'pesan' => ['required', 'string', 'max:1000'],
        ];
    }
}
