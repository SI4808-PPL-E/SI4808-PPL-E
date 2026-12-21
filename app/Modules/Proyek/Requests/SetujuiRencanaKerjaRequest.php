<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Requests;

use App\Modules\Proyek\Models\Proyek;
use Illuminate\Foundation\Http\FormRequest;

class SetujuiRencanaKerjaRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        $proyek = $this->route('proyek');

        return $user !== null
            && $proyek instanceof Proyek
            && $user->isKlien()
            && $user->klienProfile?->id === $proyek->klien_profile_id;
    }

    public function rules(): array
    {
        return [
            'konfirmasi' => ['accepted'],
            'versi_draf' => ['required', 'string', 'regex:/\A[a-f0-9]{64}\z/'],
        ];
    }

    public function messages(): array
    {
        return [
            'konfirmasi.accepted' => 'Tinjau usulan Freelancer sebelum menyetujuinya.',
            'versi_draf.*' => 'Muat ulang halaman dan tinjau usulan terbaru.',
        ];
    }
}
