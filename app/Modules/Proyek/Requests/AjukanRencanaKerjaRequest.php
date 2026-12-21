<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Requests;

use App\Modules\Proyek\Models\Proyek;
use Illuminate\Foundation\Http\FormRequest;

class AjukanRencanaKerjaRequest extends FormRequest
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
            'konfirmasi' => ['accepted'],
            'versi_draf' => ['required', 'string', 'regex:/\A[a-f0-9]{64}\z/'],
        ];
    }

    public function messages(): array
    {
        return [
            'konfirmasi.accepted' => 'Tinjau bobot dan kriteria penerimaan sebelum mengajukan usulan.',
            'versi_draf.*' => 'Muat ulang halaman dan tinjau draf terbaru.',
        ];
    }
}
