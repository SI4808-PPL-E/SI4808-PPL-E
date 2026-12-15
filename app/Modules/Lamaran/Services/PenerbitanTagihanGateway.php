<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Services;

use App\Modules\Pembayaran\Services\TagihanEscrowService;

class PenerbitanTagihanGateway
{
    public function __construct(private readonly TagihanEscrowService $escrow) {}

    public function terbitkanUntukProyek(int $proyekId, int $aktorUserId): int
    {
        return $this->escrow->terbitkanUntukProyek($proyekId, $aktorUserId);
    }
}
