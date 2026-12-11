<?php

declare(strict_types=1);

namespace App\Modules\Pembayaran\Requests;

use App\Modules\Pembayaran\Models\Invoice;
use Illuminate\Foundation\Http\FormRequest;

class BatalkanTagihanRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Invoice $invoice */
        $invoice = $this->route('invoice');

        return $this->user()?->can('batalkan', $invoice) ?? false;
    }

    public function rules(): array
    {
        return [
            'konfirmasi' => ['required', 'accepted'],
        ];
    }

    public function messages(): array
    {
        return [
            'konfirmasi.required' => 'Konfirmasi pembatalan wajib disetujui.',
            'konfirmasi.accepted' => 'Konfirmasi pembatalan wajib disetujui.',
        ];
    }
}
