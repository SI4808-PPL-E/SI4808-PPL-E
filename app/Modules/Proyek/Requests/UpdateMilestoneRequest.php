<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Requests;

use App\Modules\Proyek\Models\Milestone;

class UpdateMilestoneRequest extends MilestoneRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        /** @var Milestone|null $milestone */
        $milestone = $this->route('milestone');

        return $milestone !== null && $this->user() !== null && $this->user()->can('update', $milestone);
    }
}
