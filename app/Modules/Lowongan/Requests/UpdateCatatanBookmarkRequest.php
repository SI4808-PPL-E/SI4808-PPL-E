<?php

declare(strict_types=1);

namespace App\Modules\Lowongan\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateCatatanBookmarkRequest extends FormRequest
{
    public function authorize(): bool
    {
        abort_unless($this->user()?->freelancerProfile, 403, 'Akses ditolak: Profil Freelancer tidak ditemukan.');

        return true;
    }

    public function rules(): array
    {
        return ['catatan' => ['nullable', 'string', 'max:1000']];
    }
}
