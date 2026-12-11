<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Requests;

use App\Modules\Proyek\Models\Submission;
use Illuminate\Foundation\Http\FormRequest;

class MintaPerbaikanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('requestRevision', [Submission::class, $this->route('proyek')]);
    }

    public function rules(): array
    {
        return ['umpan_balik_klien' => ['required', 'string', 'max:2000']];
    }

    public function messages(): array
    {
        return [
            'umpan_balik_klien.required' => 'Jelaskan bagian yang perlu diperbaiki.',
            'umpan_balik_klien.max' => 'Umpan balik maksimal 2000 karakter.',
        ];
    }
}
