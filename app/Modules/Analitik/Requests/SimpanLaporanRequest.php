<?php

declare(strict_types=1);

namespace App\Modules\Analitik\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SimpanLaporanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $uniqueName = Rule::unique('laporan_tersimpan', 'nama')
            ->where('admin_id', $this->user()->id);

        if ($this->route('laporanTersimpan')) {
            $uniqueName->ignore($this->route('laporanTersimpan')->id);
        }

        return [
            'nama' => ['required', 'string', 'max:120', $uniqueName],
            'filter' => ['required', 'array'],
            'filter.mode_lowongan' => ['nullable', 'in:Freelance,Karier'],
            'periode' => ['required', 'array'],
            'periode.dari' => ['required', 'date_format:Y-m-d'],
            'periode.sampai' => ['required', 'date_format:Y-m-d', 'after_or_equal:periode.dari'],
        ];
    }
}
