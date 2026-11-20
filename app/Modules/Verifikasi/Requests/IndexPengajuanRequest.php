<?php

declare(strict_types=1);

namespace App\Modules\Verifikasi\Requests;

use App\Modules\Verifikasi\Enums\StatusPengajuan;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexPengajuanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'status' => ['nullable', Rule::enum(StatusPengajuan::class)],
        ];
    }
}
