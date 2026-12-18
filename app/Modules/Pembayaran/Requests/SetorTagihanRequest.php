<?php

declare(strict_types=1);

namespace App\Modules\Pembayaran\Requests;

use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Pembayaran\Requests\Concerns\WajibKonfirmasi;
use Illuminate\Foundation\Http\FormRequest;

class SetorTagihanRequest extends FormRequest
{
    use WajibKonfirmasi;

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
        return $this->aturanKonfirmasi();
    }

    public function messages(): array
    {
        return $this->pesanKonfirmasi('Konfirmasi setoran');
    }
}
