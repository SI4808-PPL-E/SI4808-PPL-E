<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Requests;

use App\Modules\Proyek\Models\Proyek;
use Illuminate\Foundation\Http\FormRequest;

class SimpanRencanaKerjaRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        $proyek = $this->route('proyek');

        return $user !== null
            && $proyek instanceof Proyek
            && $user->isFreelancer()
            && $user->freelancerProfile?->id === $proyek->freelancer_profile_id;
    }

    public function rules(): array
    {
        return [
            'jenis' => ['required', 'in:website,desain'],
            'hasil_utama' => ['required', 'string', 'max:3000'],
            'batas_lingkup' => ['nullable', 'string', 'max:3000'],
            'acuan' => ['nullable', 'string', 'max:3000'],
            'item' => ['required', 'array', 'min:1', 'max:20'],
            'item.*.judul' => ['required', 'string', 'max:255'],
            'item.*.bobot_nominal' => ['required', 'numeric', 'gt:0', 'regex:/\A[0-9]{1,13}(?:\.[0-9]{1,2})?\z/'],
            'item.*.deadline' => ['required', 'date_format:Y-m-d'],
            'item.*.kriteria_penerimaan' => ['required', 'string', 'max:3000'],
            'item.*.panduan_bukti' => ['required', 'string', 'max:3000'],
        ];
    }

    public function messages(): array
    {
        return ['item.*.bobot_nominal.regex' => 'Isi bobot dalam rupiah dengan maksimal dua angka desimal, tanpa pemisah ribuan.'];
    }
}
