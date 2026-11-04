<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Requests;

use App\Modules\Proyek\Models\DiskusiProyek;
use App\Modules\Proyek\Services\DiskusiProyekService;
use Closure;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Validasi sunting pesan diskusi proyek milik sendiri (PBI-M5-03).
 */
class UpdateDiskusiProyekRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     * Policy memastikan pesan milik sendiri + partisipan + proyek Berjalan.
     */
    public function authorize(): bool
    {
        /** @var DiskusiProyek|null $pesan */
        $pesan = $this->route('pesan');

        return $pesan !== null
            && $this->user() !== null
            && $this->user()->can('sunting', $pesan);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<mixed>>
     */
    public function rules(): array
    {
        return [
            'pesan' => [
                'required',
                'string',
                'max:'.DiskusiProyekService::PESAN_MAKS_KARAKTER,
                function (string $attribute, mixed $value, Closure $fail) {
                    if (trim((string) $value) === '') {
                        $fail('Pesan tidak boleh kosong.');
                    }
                },
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'pesan.required' => 'Pesan tidak boleh kosong.',
            'pesan.max' => 'Pesan maksimal '.DiskusiProyekService::PESAN_MAKS_KARAKTER.' karakter.',
        ];
    }
}
