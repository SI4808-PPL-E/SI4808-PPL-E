<?php

declare(strict_types=1);

namespace App\Modules\Shared\Enums;

enum Role: string
{
    case ADMIN = 'Admin';
    case KLIEN = 'Klien';
    case FREELANCER = 'Freelancer';
}
