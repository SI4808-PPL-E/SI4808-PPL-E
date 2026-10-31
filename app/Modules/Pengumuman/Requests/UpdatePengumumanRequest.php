<?php

declare(strict_types=1);

namespace App\Modules\Pengumuman\Requests;

class UpdatePengumumanRequest extends StorePengumumanRequest
{
    public function rules(): array
    {
        return [
            ...parent::rules(),
            'hapus_banner' => ['nullable', 'boolean'],
        ];
    }
}
