<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Requests;

use App\Modules\Proyek\Models\Milestone;
use Illuminate\Foundation\Http\FormRequest;

class KonfirmasiSelesaiProyekRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', [Milestone::class, $this->route('proyek')]) ?? false;
    }

    public function rules(): array
    {
        return ['konfirmasi' => ['accepted']];
    }

    public function messages(): array
    {
        return ['konfirmasi.accepted' => 'Konfirmasi bahwa hasil proyek telah ditinjau sebelum dana dilepas.'];
    }
}
