<?php

declare(strict_types=1);

namespace App\Modules\Pembayaran\Requests;

use App\Modules\Pembayaran\Models\Invoice;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Revisi PBI-M6-03 — Arsip tagihan. Alasan wajib (10–500 karakter) untuk Admin dan Klien.
 */
class ArsipkanTagihanRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Invoice $invoice */
        $invoice = $this->route('invoice');

        return $this->user()?->can('arsipkan', $invoice) ?? false;
    }

    public function rules(): array
    {
        return [
            'alasan' => ['required', 'string', 'min:10', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'alasan.required' => 'Alasan pengarsipan wajib diisi.',
            'alasan.min' => 'Alasan pengarsipan minimal :min karakter.',
            'alasan.max' => 'Alasan pengarsipan maksimal :max karakter.',
        ];
    }
}
