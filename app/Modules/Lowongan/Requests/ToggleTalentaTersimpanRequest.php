<?php

declare(strict_types=1);

namespace App\Modules\Lowongan\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class ToggleTalentaTersimpanRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $user = $this->user();

        return $user !== null && $user->isKlien() && $user->klienProfile !== null;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'freelancer_profile_id' => ['sometimes', 'integer', 'exists:freelancer_profiles,id'],
            'catatan' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'freelancer_profile_id.exists' => 'Profil talenta tidak ditemukan.',
            'catatan.string' => 'Catatan shortlist harus berupa teks.',
            'catatan.max' => 'Catatan shortlist maksimal 1000 karakter.',
        ];
    }
}
