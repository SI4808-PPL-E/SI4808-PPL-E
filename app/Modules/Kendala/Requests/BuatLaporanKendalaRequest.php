<?php

declare(strict_types=1);

namespace App\Modules\Kendala\Requests;

use App\Modules\Kendala\Enums\KategoriKendala;
use App\Modules\Kendala\Models\LaporanKendala;
use App\Modules\Pembayaran\Requests\Concerns\WajibKonfirmasi;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * PBI-M6-05 — Klien melaporkan kendala proyek (UC-31).
 * Kepemilikan dan status proyek diperiksa LaporanKendalaService di dalam transaksi terkunci.
 */
class BuatLaporanKendalaRequest extends FormRequest
{
    use WajibKonfirmasi;

    /**
     * Hanya Klien berprofil (LaporanKendalaPolicy::create).
     */
    public function authorize(): bool
    {
        return $this->user()?->can('create', LaporanKendala::class) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'proyek_id' => ['required', 'integer'],
            'kategori' => ['required', Rule::enum(KategoriKendala::class)],
            'deskripsi' => ['required', 'string', 'min:20', 'max:2000'],
            ...$this->aturanKonfirmasi(),
        ];
    }

    /**
     * 'kategori.enum' harus tetap datar: dalam bentuk bertingkat, Laravel mencari nama kelas
     * Enum sebagai kunci dan memakai pesan bawaan.
     *
     * @return array<string, string|array<string, string>>
     */
    public function messages(): array
    {
        return [
            'proyek_id.required' => 'Proyek yang dilaporkan wajib dipilih.',
            'proyek_id.integer' => 'Proyek yang dilaporkan tidak valid.',
            'kategori.required' => 'Kategori kendala wajib dipilih.',
            'kategori.enum' => 'Kategori kendala tidak valid.',
            'deskripsi' => [
                'required' => 'Deskripsi kendala wajib diisi.',
                'string' => 'Deskripsi kendala tidak valid.',
                'min' => 'Deskripsi kendala minimal 20 karakter.',
                'max' => 'Deskripsi kendala maksimal 2000 karakter.',
            ],
            ...$this->pesanKonfirmasi('Konfirmasi laporan'),
        ];
    }
}
