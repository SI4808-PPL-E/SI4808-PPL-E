<?php

declare(strict_types=1);

namespace App\Modules\Analitik\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class AnalitikFilterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'dari' => ['nullable', 'date_format:Y-m-d'],
            'sampai' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:dari'],
            'mode_lowongan' => ['nullable', 'in:Freelance,Karier'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($this->filled('dari') !== $this->filled('sampai')) {
                    $validator->errors()->add('periode', 'Tanggal awal dan akhir harus diisi bersama.');
                }
            },
        ];
    }
}
