<?php

declare(strict_types=1);

namespace App\Modules\Konfigurasi\Requests;

use App\Modules\Konfigurasi\Models\Keahlian;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\DB;

class SimpanKeahlianRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    protected function prepareForValidation(): void
    {
        $nama = $this->input('nama');

        if (is_string($nama)) {
            $this->merge([
                'nama' => preg_replace('/\s+/u', ' ', trim($nama)) ?? trim($nama),
            ]);
        }
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $keahlian = $this->route('keahlian');

        return [
            'nama' => [
                'required',
                'string',
                'max:100',
                function (string $attribute, string $value, \Closure $fail) use ($keahlian): void {
                    $query = DB::table('keahlian')
                        ->whereRaw('LOWER(TRIM(nama)) = ?', [mb_strtolower($value)]);

                    if ($keahlian instanceof Keahlian) {
                        $query->where('id', '!=', $keahlian->getKey());
                    }

                    if ($query->exists()) {
                        $fail('Nama keahlian sudah digunakan.');
                    }
                },
            ],
            'aktif' => ['sometimes', 'boolean'],
        ];
    }
}
