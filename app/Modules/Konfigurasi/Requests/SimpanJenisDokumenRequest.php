<?php

declare(strict_types=1);

namespace App\Modules\Konfigurasi\Requests;

use App\Modules\Konfigurasi\Models\JenisDokumen;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class SimpanJenisDokumenRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, array<mixed>|string> */
    public function rules(): array
    {
        $uniqueNama = Rule::unique('jenis_dokumen', 'nama')
            ->where('jalur', $this->input('jalur'));
        $jenisDokumen = $this->route('jenisDokumen');

        if ($jenisDokumen instanceof JenisDokumen) {
            $uniqueNama->ignore($jenisDokumen->getKey());
        }

        return [
            'nama' => ['required', 'string', 'max:100', $uniqueNama],
            'jalur' => ['required', 'string', Rule::in(['akademik', 'profesional'])],
            'wajib' => ['required', 'boolean'],
            'kelompok_alternatif' => ['present', 'nullable', 'string', 'max:100'],
            'aktif' => ['sometimes', 'boolean'],
        ];
    }

    /** @return list<callable(Validator): void> */
    public function after(): array
    {
        return [function (Validator $validator): void {
            if ($this->boolean('wajib') && $this->filled('kelompok_alternatif')) {
                $validator->errors()->add(
                    'kelompok_alternatif',
                    'Dokumen wajib individual tidak boleh menjadi anggota kelompok alternatif.'
                );
            }
        }];
    }
}
