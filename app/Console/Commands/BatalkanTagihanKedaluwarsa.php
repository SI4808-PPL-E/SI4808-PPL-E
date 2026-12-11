<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Modules\Pembayaran\Services\TagihanEscrowService;
use Illuminate\Console\Command;

class BatalkanTagihanKedaluwarsa extends Command
{
    protected $signature = 'tagihan:batalkan-kedaluwarsa';

    protected $description = 'Membatalkan tagihan escrow Belum Dibayar yang melewati batas setoran';

    public function handle(TagihanEscrowService $service): int
    {
        $jumlah = $service->batalkanKedaluwarsa();
        $this->info("Tagihan escrow kedaluwarsa dibatalkan: {$jumlah}.");

        return self::SUCCESS;
    }
}
