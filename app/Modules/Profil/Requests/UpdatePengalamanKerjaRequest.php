<?php

declare(strict_types=1);

namespace App\Modules\Profil\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePengalamanKerjaRequest extends FormRequest
{
    public function authorize(): bool
    {
        $pengalaman = $this->route('pengalaman');

        return $this->user()?->isFreelancer()
            && $pengalaman
            && $this->user()->can('update', $pengalaman);
    }

    public function rules(): array
    {
        return [
            'posisi' => ['required', 'string', 'max:255'],
            'instansi' => ['required', 'string', 'max:255'],
            'tanggal_mulai' => ['required', 'date', 'before_or_equal:today'],
            'tanggal_selesai' => ['nullable', 'date', 'after_or_equal:tanggal_mulai', 'before_or_equal:today'],
        ];
    }

    public function messages(): array
    {
        return [
            'posisi.required' => 'Posisi atau peran pekerjaan wajib diisi.',
            'instansi.required' => 'Nama instansi atau perusahaan wajib diisi.',
            'tanggal_mulai.required' => 'Tanggal mulai bekerja wajib diisi.',
            'tanggal_mulai.date' => 'Format tanggal mulai tidak valid.',
            'tanggal_mulai.before_or_equal' => 'Tanggal mulai tidak boleh melebihi tanggal hari ini.',
            'tanggal_selesai.date' => 'Format tanggal selesai tidak valid.',
            'tanggal_selesai.after_or_equal' => 'Tanggal selesai tidak boleh lebih awal daripada tanggal mulai.',
            'tanggal_selesai.before_or_equal' => 'Tanggal selesai tidak boleh melebihi tanggal hari ini.',
        ];
    }
}
