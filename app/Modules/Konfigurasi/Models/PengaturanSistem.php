<?php

declare(strict_types=1);

namespace App\Modules\Konfigurasi\Models;

use Illuminate\Database\Eloquent\Model;

class PengaturanSistem extends Model
{
    protected $table = 'pengaturan_sistem';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'kunci',
        'nilai',
        'tipe',
        'deskripsi',
    ];
}
