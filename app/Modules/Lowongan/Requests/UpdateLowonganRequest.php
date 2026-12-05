<?php

declare(strict_types=1);

namespace App\Modules\Lowongan\Requests;

use App\Modules\Lowongan\Enums\ModeLowongan;
use App\Modules\Lowongan\Models\Lowongan;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateLowonganRequest extends FormRequest
{
    /**
     * Tentukan otorisasi permintaan.
     */
    public function authorize(): bool
    {
        $user = $this->user();
        if ($user === null || ! $user->isKlien() || $user->klienProfile === null) {
            return false;
        }

        /** @var Lowongan|null $lowongan */
        $lowongan = $this->route('lowongan');

        if ($lowongan instanceof Lowongan) {
            return $user->klienProfile->id === $lowongan->klien_profile_id;
        }

        return true;
    }

    /**
     * Aturan validasi pembaruan lowongan.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'mode' => ['required', 'string', Rule::enum(ModeLowongan::class)],
            'kategori_id' => [
                'required',
                'integer',
                Rule::exists('kategori_keahlian', 'id')->where('aktif', true),
            ],
            'judul' => ['required', 'string', 'max:255'],
            'deskripsi' => ['required', 'string', 'min:10'],
            'anggaran_min' => ['required', 'numeric', 'min:0'],
            'anggaran_maks' => ['required', 'numeric', 'gte:anggaran_min'],
            'tenggat' => ['required', 'date', 'after_or_equal:today'],
            'action' => ['nullable', 'string', 'in:draf,publish,update'],
        ];
    }

    /**
     * Pesan kustom validasi dalam Bahasa Indonesia.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'mode.required' => 'Mode lowongan (Freelance atau Karier) wajib dipilih.',
            'mode.enum' => 'Mode lowongan yang dipilih tidak valid.',
            'kategori_id.required' => 'Kategori keahlian wajib dipilih.',
            'kategori_id.exists' => 'Kategori keahlian tidak ditemukan atau sudah tidak aktif.',
            'judul.required' => 'Judul lowongan wajib diisi.',
            'judul.max' => 'Judul lowongan maksimal 255 karakter.',
            'deskripsi.required' => 'Deskripsi lowongan wajib diisi.',
            'deskripsi.min' => 'Deskripsi lowongan minimal 10 karakter.',
            'anggaran_min.required' => 'Anggaran minimum wajib diisi.',
            'anggaran_min.numeric' => 'Anggaran minimum harus berupa nominal angka valid.',
            'anggaran_min.min' => 'Anggaran minimum tidak boleh kurang dari Rp 0.',
            'anggaran_maks.required' => 'Anggaran maksimum wajib diisi.',
            'anggaran_maks.numeric' => 'Anggaran maksimum harus berupa nominal angka valid.',
            'anggaran_maks.gte' => 'Anggaran maksimum harus lebih besar atau sama dengan anggaran minimum.',
            'tenggat.required' => 'Tenggat waktu pendaftaran lowongan wajib ditentukan.',
            'tenggat.date' => 'Format tanggal tenggat waktu tidak valid.',
            'tenggat.after_or_equal' => 'Tenggat waktu lamaran tidak boleh sudah lewat dari hari ini.',
            'action.in' => 'Aksi yang dipilih harus berupa draf, publish, atau update.',
        ];
    }
}
