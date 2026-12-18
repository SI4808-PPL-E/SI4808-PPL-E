<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Requests;

use App\Modules\Proyek\Models\Submission;
use Illuminate\Foundation\Http\FormRequest;

class TerimaBuktiKerjaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('review', [Submission::class, $this->route('proyek')]);
    }

    public function rules(): array
    {
        return ['kriteria_diperiksa' => ['accepted']];
    }

    public function messages(): array
    {
        return ['kriteria_diperiksa.accepted' => 'Konfirmasikan bahwa hasil sudah diperiksa dan sesuai dengan acuan.'];
    }
}
