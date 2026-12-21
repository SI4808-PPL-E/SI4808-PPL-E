<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Requests;

use App\Modules\Proyek\Models\Proyek;
use Illuminate\Foundation\Http\FormRequest;

class RevisiRencanaKerjaRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        $proyek = $this->route('proyek');

        return $user !== null
            && $proyek instanceof Proyek
            && $user->isKlien()
            && $user->klienProfile?->id === $proyek->klien_profile_id;
    }

    public function rules(): array
    {
        return [
            'alasan' => ['required', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return ['alasan.required' => 'Tuliskan alasan revisi agar Freelancer tahu bagian yang perlu diperbaiki.'];
    }
}
