<?php

use App\Modules\Lamaran\Services\KonfirmasiLamaranService;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('lamaran:tutup-konfirmasi-kedaluwarsa', function (KonfirmasiLamaranService $service) {
    $jumlah = $service->prosesKedaluwarsa();
    $this->info("Lamaran kedaluwarsa ditutup: {$jumlah}.");
})->purpose('Menutup lamaran Accepted yang melewati batas konfirmasi');

Schedule::command('lamaran:tutup-konfirmasi-kedaluwarsa')
    ->everyMinute()
    ->withoutOverlapping();

Schedule::command('tagihan:batalkan-kedaluwarsa')
    ->everyMinute()
    ->withoutOverlapping();
