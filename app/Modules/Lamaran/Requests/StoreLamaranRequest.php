<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreLamaranRequest extends FormRequest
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
            'lowongan_id' => ['required', 'integer', 'min:1'],
            'proposal' => ['required', 'string', 'min:150', 'max:1500'],
            'penawaran_harga' => [
                'required',
                'numeric',
                'decimal:0,2',
                'min:0.01',
                'max:9999999999999.99',
            ],
            'estimasi_hari' => ['required', 'integer', 'min:1'],
        ];
    }
}
