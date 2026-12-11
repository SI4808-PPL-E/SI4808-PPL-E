<?php

declare(strict_types=1);

namespace App\Modules\Profil\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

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
            'tautan' => ['nullable', 'url:http,https', 'max:255'],
            'berkas' => [
                'nullable',
                'file',
                'mimes:pdf,jpg,jpeg,png',
                'max:5120',
            ],
            'remove_berkas' => ['nullable', 'boolean'],
        ];
    }

    /**
     * Memastikan portofolio tetap memiliki tautan HTTP/HTTPS atau berkas setelah diperbarui.
     *
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $portofolio = $this->route('portofolio');
                $hasTautan = filled($this->input('tautan'));
                $hasNewBerkas = $this->hasFile('berkas');
                $keepsExistingBerkas = $portofolio?->file_path && ! $this->boolean('remove_berkas');

                if (! $hasTautan && ! $hasNewBerkas && ! $keepsExistingBerkas) {
                    $validator->errors()->add(
                        'tautan',
                        'Portofolio harus memiliki minimal satu tautan URL (http/https) atau berkas lampiran.'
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
