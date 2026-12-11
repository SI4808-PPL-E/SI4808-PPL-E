<?php

declare(strict_types=1);

namespace App\Modules\Konfigurasi\Requests;

use App\Modules\Konfigurasi\Models\Keahlian;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SimpanKeahlianRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $uniqueName = Rule::unique('keahlian', 'nama');
        $keahlian = $this->route('keahlian');

        if ($keahlian instanceof Keahlian) {
            $uniqueName->ignore($keahlian->getKey());
        }

        return [
            'nama' => ['required', 'string', 'max:100', $uniqueName],
            'aktif' => ['sometimes', 'boolean'],
        ];
    }
}
