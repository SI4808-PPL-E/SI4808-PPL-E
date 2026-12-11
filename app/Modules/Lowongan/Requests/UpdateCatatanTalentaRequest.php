<?php

declare(strict_types=1);

namespace App\Modules\Lowongan\Requests;

use App\Modules\Lowongan\Models\TalentaTersimpan;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateCatatanTalentaRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $user = $this->user();
        if ($user === null || ! $user->isKlien() || $user->klienProfile === null) {
            return false;
        }

        /** @var TalentaTersimpan|null $shortlist */
        $shortlist = $this->route('talentaTersimpan');
        if ($shortlist instanceof TalentaTersimpan) {
            return $user->klienProfile->id === $shortlist->klien_profile_id;
        }

        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'catatan' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'catatan.string' => 'Catatan shortlist harus berupa teks.',
            'catatan.max' => 'Catatan shortlist maksimal 1000 karakter.',
        ];
    }
}
