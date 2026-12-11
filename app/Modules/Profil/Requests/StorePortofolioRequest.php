<?php

declare(strict_types=1);

namespace App\Modules\Profil\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StorePortofolioRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isFreelancer() ?? false;
    }

    public function rules(): array
    {
        return [
            'judul' => ['required', 'string', 'max:255'],
            'deskripsi' => ['nullable', 'string', 'max:5000'],
            'tautan' => ['nullable', 'url:http,https', 'max:255'],
            'berkas' => [
                'nullable',
                'file',
                'mimes:pdf,jpg,jpeg,png',
                'max:5120',
            ],
        ];
    }

    /**
     * Memastikan portofolio menyertakan minimal satu tautan HTTP/HTTPS atau berkas lampiran.
     *
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if (! filled($this->input('tautan')) && ! $this->hasFile('berkas')) {
                    $validator->errors()->add(
                        'tautan',
                        'Sertakan minimal satu tautan URL (http/https) atau unggah berkas portofolio.'
                    );
                }
            },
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
