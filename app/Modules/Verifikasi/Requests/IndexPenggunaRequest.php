<?php

declare(strict_types=1);

namespace App\Modules\Verifikasi\Requests;

use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Enums\StatusAkun;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexPenggunaRequest extends FormRequest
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
            'cari' => ['nullable', 'string', 'max:100'],
            'peran' => ['nullable', Rule::enum(Role::class)],
            'status' => ['nullable', Rule::enum(StatusAkun::class)],
        ];
    }
}
