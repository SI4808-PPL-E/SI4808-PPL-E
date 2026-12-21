<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Requests;

use App\Modules\Proyek\Enums\StatusTask;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UbahStatusMilestoneRequest extends FormRequest
{
    public function authorize(): bool
    {
        $milestone = $this->route('milestone');

        return $milestone !== null && $this->user() !== null && $this->user()->can('tandaiDone', $milestone);
    }

    public function rules(): array
    {
        return [
            'status' => ['required', 'string', Rule::enum(StatusTask::class)->except(StatusTask::PERLU_PERBAIKAN)],
        ];
    }

    public function messages(): array
    {
        return ['status.enum' => trans('validation.in', ['attribute' => 'status'])];
    }
}
