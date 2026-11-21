<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Enums;

enum StatusTask: string
{
    case TODO = 'To-Do';
    case IN_PROGRESS = 'In Progress';
    case IN_REVIEW = 'In Review';
    case PERLU_PERBAIKAN = 'Perlu Perbaikan';
    case DONE = 'Done';
}
