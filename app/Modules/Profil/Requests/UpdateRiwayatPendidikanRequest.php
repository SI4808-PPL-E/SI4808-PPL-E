<?php

declare(strict_types=1);

namespace App\Modules\Profil\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateRiwayatPendidikanRequest extends FormRequest
{
    public function authorize(): bool
    {
        $pendidikan = $this->route('pendidikan');

        return $this->user()?->isFreelancer()
            && $pendidikan
            && $this->user()->can('update', $pendidikan);
    }

    public function rules(): array
    {
        $currentYear = (int) date('Y');

        return [
            'institusi' => ['required', 'string', 'max:255'],
            'jurusan' => ['required', 'string', 'max:255'],
            'tahun_lulus' => ['required', 'integer', 'min:1950', 'max:'.($currentYear + 10)],
            'jenis' => ['required', 'string', 'max:50'],
        ];
    }

    public function messages(): array
    {
        return [
            'institusi.required' => 'Nama institusi wajib diisi.',
            'jurusan.required' => 'Nama jurusan atau program studi wajib diisi.',
            'tahun_lulus.required' => 'Tahun kelulusan wajib diisi.',
            'tahun_lulus.integer' => 'Tahun kelulusan harus berupa angka tahun.',
            'jenis.required' => 'Jenis pendidikan wajib dipilih.',
        ];
    }
}
