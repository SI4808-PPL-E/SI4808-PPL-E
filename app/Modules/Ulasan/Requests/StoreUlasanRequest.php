<?php

declare(strict_types=1);

namespace App\Modules\Ulasan\Requests;

use App\Modules\Proyek\Models\Proyek;
use App\Modules\Ulasan\Models\Ulasan;
use Illuminate\Foundation\Http\FormRequest;

class StoreUlasanRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Proyek $proyek */
        $proyek = $this->route('proyek');

        return $this->user()?->can('create', [Ulasan::class, $proyek]) ?? false;
    }

    public function rules(): array
    {
        return [
            'rating' => ['required', 'integer', 'between:1,5'],
            'komentar' => ['required', 'string', 'max:2000'],
        ];
    }

    public function messages(): array
    {
        return [
            'rating.required' => 'Rating wajib dipilih.',
            'rating.integer' => 'Rating harus berupa bilangan bulat.',
            'rating.between' => 'Rating harus bernilai 1 sampai 5.',
            'komentar.required' => 'Komentar ulasan wajib diisi.',
            'komentar.max' => 'Komentar ulasan maksimal 2000 karakter.',
        ];
    }
}
