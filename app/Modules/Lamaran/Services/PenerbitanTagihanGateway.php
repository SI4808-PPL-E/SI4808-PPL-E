<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Services;

use Symfony\Component\HttpKernel\Exception\ServiceUnavailableHttpException;

class PenerbitanTagihanGateway
{
    public function terbitkanUntukProyek(int $proyekId, int $aktorUserId): int
    {
        throw new ServiceUnavailableHttpException(
            null,
            'Konfirmasi Freelance belum tersedia karena layanan tagihan escrow belum terintegrasi.'
        );
    }
}
