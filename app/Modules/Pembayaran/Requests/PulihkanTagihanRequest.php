<?php

declare(strict_types=1);

namespace App\Modules\Pembayaran\Requests;

use App\Modules\Pembayaran\Models\Invoice;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Revisi PBI-M6-03 — Admin memulihkan tagihan yang diarsipkan (tanpa isian).
 */
class PulihkanTagihanRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Invoice $invoice */
        $invoice = $this->route('invoice');

        return $this->user()?->can('pulihkan', $invoice) ?? false;
    }

    public function rules(): array
    {
        return [];
    }
}
