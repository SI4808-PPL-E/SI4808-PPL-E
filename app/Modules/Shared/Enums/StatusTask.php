<?php

declare(strict_types=1);

namespace App\Modules\Shared\Enums;

enum StatusTask: string
{
    case TODO = 'To-Do';
    case PERLU_PERBAIKAN = 'Perlu Perbaikan';
    case DONE = 'Done';
}
