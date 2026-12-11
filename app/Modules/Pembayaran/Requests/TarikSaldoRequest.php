<?php

declare(strict_types=1);

namespace App\Modules\Pembayaran\Requests;

use App\Modules\Pembayaran\Models\Dompet;
use Illuminate\Foundation\Http\FormRequest;

/**
 * PBI-M6-04 — Tarik saldo (simulasi) oleh Freelancer (UC-30).
 * Batas saldo diperiksa DompetService di dalam transaksi terkunci, bukan di sini.
 */
class TarikSaldoRequest extends FormRequest
{
    /**
     * Hanya Freelancer berprofil (DompetPolicy::kelola).
     */
    public function authorize(): bool
    {
        return $this->user()?->can('kelola', Dompet::class) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'nominal' => ['required', 'numeric', 'decimal:0,2', 'gt:0', 'max:9999999999999.99'],
            // Minimal 4 digit; hanya angka, spasi, dan tanda hubung.
            'rekening_tujuan' => ['required', 'string', 'max:30', 'regex:/^(?=(?:\D*\d){4})[\d\s-]+$/'],
            'konfirmasi' => ['required', 'accepted'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'nominal.required' => 'Nominal penarikan wajib diisi.',
            'nominal.numeric' => 'Nominal penarikan harus berupa angka.',
            'nominal.decimal' => 'Nominal penarikan maksimal memiliki 2 angka desimal.',
            'nominal.gt' => 'Nominal penarikan harus lebih dari nol.',
            'nominal.max' => 'Nominal penarikan melebihi batas yang diizinkan.',
            'rekening_tujuan.required' => 'Rekening tujuan wajib diisi.',
            'rekening_tujuan.string' => 'Rekening tujuan tidak valid.',
            'rekening_tujuan.max' => 'Rekening tujuan maksimal 30 karakter.',
            'rekening_tujuan.regex' => 'Rekening tujuan hanya boleh berisi angka, spasi, atau tanda hubung, minimal 4 digit.',
            'konfirmasi.required' => 'Konfirmasi penarikan wajib disetujui.',
            'konfirmasi.accepted' => 'Konfirmasi penarikan wajib disetujui.',
        ];
    }
}
