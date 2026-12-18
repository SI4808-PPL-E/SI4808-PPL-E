<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Requests;

class TerapkanRencanaKerjaRequest extends SimpanRencanaKerjaRequest
{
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
            'konfirmasi.accepted' => 'Tinjau bobot dan kriteria penerimaan sebelum menerapkan rencana.',
            'versi_draf.*' => 'Muat ulang halaman dan tinjau draf terbaru.',
        ];
    }
}
