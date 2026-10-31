<?php

declare(strict_types=1);

namespace App\Modules\Pengumuman\Requests;

use App\Modules\Pengumuman\Enums\TargetPengumuman;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePengumumanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    public function rules(): array
    {
        return [
            'judul' => ['required', 'string', 'max:255'],
            'isi' => ['required', 'string', 'max:5000'],
            'banner' => ['nullable', 'image', 'mimes:jpg,jpeg,png', 'max:2048'],
            'target' => ['required', Rule::enum(TargetPengumuman::class)],
            'tanggal_mulai' => ['required', 'date'],
            'tanggal_selesai' => ['required', 'date', 'after_or_equal:tanggal_mulai'],
        ];
    }

    public function messages(): array
    {
        return [
            'judul.required' => 'Judul pengumuman wajib diisi.',
            'isi.required' => 'Isi pengumuman wajib diisi.',
            'banner.image' => 'Banner harus berupa gambar.',
            'banner.mimes' => 'Format banner harus JPG atau PNG.',
            'banner.max' => 'Ukuran banner maksimal 2 MB.',
            'target.required' => 'Target pembaca wajib dipilih.',
            'tanggal_mulai.required' => 'Tanggal mulai tayang wajib diisi.',
            'tanggal_selesai.required' => 'Tanggal selesai tayang wajib diisi.',
            'tanggal_selesai.after_or_equal' => 'Tanggal selesai tidak boleh lebih awal dari tanggal mulai.',
        ];
    }
}
