<?php

declare(strict_types=1);

namespace App\Modules\Pembayaran\Requests;

use App\Modules\Pembayaran\Models\Invoice;
use Illuminate\Foundation\Http\FormRequest;

class SetorTagihanRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Invoice $invoice */
        $invoice = $this->route('invoice');

        return $this->user()?->can('setor', $invoice) ?? false;
    }

    /**
     * Nominal tidak diterima dari browser; server menghitung dari tagihan.
     */
    public function rules(): array
    {
        return [
            'konfirmasi' => ['required', 'accepted'],
        ];
    }

    public function messages(): array
    {
        return [
            'konfirmasi.required' => 'Konfirmasi setoran wajib disetujui.',
            'konfirmasi.accepted' => 'Konfirmasi setoran wajib disetujui.',
        ];
    }
}
