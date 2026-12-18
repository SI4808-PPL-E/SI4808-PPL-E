<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Requests;

use Illuminate\Foundation\Http\FormRequest;

abstract class MilestoneRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'judul' => ['required', 'string', 'max:255'],
            'bobot_nominal' => ['required', 'numeric', 'min:1', 'regex:/\A[0-9]{1,13}(?:\.[0-9]{1,2})?\z/'],
            'deadline' => ['required', 'date'],
        ];
    }

    public function messages(): array
    {
        return [
            'judul.required' => 'Judul milestone wajib diisi.',
            'judul.max' => 'Judul milestone maksimal 255 karakter.',
            'bobot_nominal.required' => 'Bobot nominal pembayaran wajib diisi.',
            'bobot_nominal.numeric' => 'Bobot nominal harus berupa angka yang valid.',
            'bobot_nominal.min' => 'Bobot nominal minimal Rp 1.',
            'bobot_nominal.regex' => 'Isi bobot dalam rupiah dengan maksimal 13 digit sebelum titik dan 2 angka desimal, tanpa pemisah ribuan.',
            'deadline.required' => 'Tenggat waktu (deadline) wajib diisi.',
            'deadline.date' => 'Format tenggat waktu tidak valid.',
        ];
    }
}
