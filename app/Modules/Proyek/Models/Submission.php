<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Submission extends Model
{
    protected $table = 'submission';

    protected $fillable = [
        'file_path',
        'tautan',
        'catatan_freelancer',
        'umpan_balik_klien',
    ];

    protected $hidden = ['file_path'];

    protected function casts(): array
    {
        return ['diterima_klien_pada' => 'datetime'];
    }

    public function sudahDitinjau(): bool
    {
        return $this->umpan_balik_klien !== null || $this->diterima_klien_pada !== null;
    }

    /** @return BelongsTo<Milestone, $this> */
    public function milestone(): BelongsTo
    {
        return $this->belongsTo(Milestone::class);
    }
}
