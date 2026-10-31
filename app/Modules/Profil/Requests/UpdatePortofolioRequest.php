<?php

declare(strict_types=1);

namespace App\Modules\Profil\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePortofolioRequest extends FormRequest
{
    public function authorize(): bool
    {
        $portofolio = $this->route('portofolio');

        return $this->user()?->isFreelancer()
            && $portofolio
            && $this->user()->can('update', $portofolio);
    }

    public function rules(): array
    {
        return [
            'judul' => ['required', 'string', 'max:255'],
            'deskripsi' => ['nullable', 'string', 'max:5000'],
            'tautan' => ['nullable', 'url', 'max:255'],
            'berkas' => [
                'nullable',
                'file',
                'mimes:pdf,jpg,jpeg,png',
                'max:5120',
            ],
            'remove_berkas' => ['nullable', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'judul.required' => 'Judul portofolio wajib diisi.',
            'tautan.url' => 'Format tautan portofolio harus berupa URL yang valid.',
            'berkas.mimes' => 'Format berkas portofolio harus berupa PDF, JPG, JPEG, atau PNG.',
            'berkas.max' => 'Ukuran berkas portofolio maksimal 5 MB (5120 KB).',
        ];
    }
}
