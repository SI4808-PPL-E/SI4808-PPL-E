<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Enums;

enum StatusLamaran: string
{
    case DIKIRIM = 'Dikirim';
    case UNDER_REVIEW = 'Under Review';
    case ACCEPTED = 'Accepted';
    case REJECTED = 'Rejected';
    case DITARIK = 'Ditarik';
    case DITUTUP = 'Ditutup';
}
