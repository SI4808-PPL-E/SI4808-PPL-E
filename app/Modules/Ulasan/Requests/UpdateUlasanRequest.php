<?php

declare(strict_types=1);

namespace App\Modules\Ulasan\Requests;

use App\Modules\Ulasan\Models\Ulasan;

class UpdateUlasanRequest extends StoreUlasanRequest
{
    public function authorize(): bool
    {
        /** @var Ulasan $ulasan */
        $ulasan = $this->route('ulasan');

        return $this->user()?->can('update', $ulasan) ?? false;
    }
}
