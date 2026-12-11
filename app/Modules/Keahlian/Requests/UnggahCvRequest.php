<?php

declare(strict_types=1);

namespace App\Modules\Keahlian\Requests;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;

class UnggahCvRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isFreelancer() ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'cv' => ['required', 'file', 'mimes:pdf', 'max:5120'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $file = $this->file('cv');

            if ($file && mb_strlen($file->getClientOriginalName()) > 255) {
                $validator->errors()->add('cv', 'Nama berkas CV tidak boleh melebihi 255 karakter.');
            }
        });
    }
}
