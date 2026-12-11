<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Requests;

use App\Modules\Proyek\Models\Submission;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\File;

class StoreSubmissionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', [Submission::class, $this->route('proyek')]);
    }

    public function rules(): array
    {
        return [
            'berkas' => ['nullable', 'required_without:tautan', File::types(['pdf', 'jpg', 'jpeg', 'png'])->max('5mb')],
            'tautan' => ['nullable', 'url:http,https', 'max:2048'],
            'catatan_freelancer' => ['nullable', 'string', 'max:2000'],
        ];
    }

    public function messages(): array
    {
        return [
            'berkas.required_without' => 'Unggah berkas atau masukkan tautan hasil kerja.',
            'berkas.uploaded' => 'Unggahan gagal. Pilih berkas PDF, JPG, atau PNG maksimal 5 MB.',
            'berkas.mimes' => 'Pilih berkas PDF, JPG, atau PNG.',
            'berkas.max' => 'Ukuran berkas maksimal 5 MB.',
            'tautan.url' => 'Masukkan tautan yang dimulai dengan https:// atau http://.',
            'tautan.max' => 'Tautan maksimal 2048 karakter.',
            'catatan_freelancer.max' => 'Catatan maksimal 2000 karakter.',
        ];
    }
}
