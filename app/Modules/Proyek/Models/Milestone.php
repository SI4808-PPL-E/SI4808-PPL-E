<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Models;

use App\Modules\Proyek\Enums\StatusTask;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Milestone extends Model
{
    use HasFactory;

    protected $table = 'milestone';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'proyek_id',
        'judul',
        'bobot_nominal',
        'deadline',
        'status',
        'kriteria_penerimaan',
        'panduan_bukti',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => StatusTask::class,
            'bobot_nominal' => 'decimal:2',
            'deadline' => 'date:Y-m-d',
        ];
    }

    /** @return BelongsTo<Proyek, $this> */
    public function proyek(): BelongsTo
    {
        return $this->belongsTo(Proyek::class, 'proyek_id');
    }

    /** @return HasMany<Submission, $this> */
    public function submissions(): HasMany
    {
        return $this->hasMany(Submission::class);
    }

    /** @return HasOne<Submission, $this> */
    public function latestSubmission(): HasOne
    {
        return $this->hasOne(Submission::class)->latestOfMany();
    }

    public function isDone(): bool
    {
        return $this->status === StatusTask::DONE;
    }

    public function punyaRevisiTerbuka(): bool
    {
        return $this->latestSubmission?->umpan_balik_klien !== null;
    }

    public function isToDo(): bool
    {
        return $this->status === StatusTask::TODO;
    }

    public function isPerluPerbaikan(): bool
    {
        return $this->status === StatusTask::PERLU_PERBAIKAN;
    }

    public function canBeMarkedDone(): bool
    {
        return in_array($this->status, [
            StatusTask::TODO,
            StatusTask::IN_PROGRESS,
            StatusTask::IN_REVIEW,
            StatusTask::PERLU_PERBAIKAN,
        ], true);
    }
}
