<?php

declare(strict_types=1);

namespace App\Modules\Shared\Models;

use Illuminate\Database\Eloquent\Model;

class PrivateFileDeletion extends Model
{
    protected $table = 'private_file_deletions';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'disk',
        'file_path',
        'attempts',
        'last_error',
    ];
}
