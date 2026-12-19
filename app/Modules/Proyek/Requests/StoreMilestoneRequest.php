<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Requests;

use App\Modules\Proyek\Models\Milestone;
use App\Modules\Proyek\Models\Proyek;

class StoreMilestoneRequest extends MilestoneRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        /** @var Proyek|null $proyek */
        $proyek = $this->route('proyek');

        return $proyek !== null && $this->user() !== null && $this->user()->can('create', [Milestone::class, $proyek]);
    }
}
