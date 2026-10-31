<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Requests;

use App\Modules\Proyek\Models\Milestone;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateMilestoneRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        /** @var Milestone|null $milestone */
        $milestone = $this->route('milestone');

        return $milestone !== null && $this->user() !== null && $this->user()->can('update', $milestone);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'judul' => ['required', 'string', 'max:255'],
            'bobot_nominal' => ['required', 'numeric', 'min:1'],
            'deadline' => ['required', 'date'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'judul.required' => 'Judul milestone wajib diisi.',
            'judul.max' => 'Judul milestone maksimal 255 karakter.',
            'bobot_nominal.required' => 'Bobot nominal pembayaran wajib diisi.',
            'bobot_nominal.numeric' => 'Bobot nominal harus berupa angka yang valid.',
            'bobot_nominal.min' => 'Bobot nominal minimal Rp 1.',
            'deadline.required' => 'Tenggat waktu (deadline) wajib diisi.',
            'deadline.date' => 'Format tenggat waktu tidak valid.',
        ];
    }
}
