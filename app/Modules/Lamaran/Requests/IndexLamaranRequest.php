<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Requests;

use App\Modules\Lamaran\Enums\StatusLamaran;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexLamaranRequest extends FormRequest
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
            'status' => ['nullable', Rule::enum(StatusLamaran::class)],
        ];
    }
}
