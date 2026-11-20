<?php

declare(strict_types=1);

namespace App\Modules\Konfigurasi\Requests;

use App\Modules\Lowongan\Models\KategoriKeahlian;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SimpanKategoriKeahlianRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, array<mixed>|string> */
    public function rules(): array
    {
        $uniqueNama = Rule::unique('kategori_keahlian', 'nama');
        $kategori = $this->route('kategoriKeahlian');

        if ($kategori instanceof KategoriKeahlian) {
            $uniqueNama->ignore($kategori->getKey());
        }

        return [
            'nama' => ['required', 'string', 'max:100', $uniqueNama],
            'aktif' => ['sometimes', 'boolean'],
        ];
    }
}
