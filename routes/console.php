<?php

use App\Modules\Lamaran\Services\KonfirmasiLamaranService;
use App\Modules\Pembayaran\Services\TagihanEscrowService;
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

// PBI-M6-03 (KE-23) — Tagihan escrow yang lewat batas setoran dibatalkan otomatis (UC-29 6a).
Artisan::command('tagihan:batalkan-kedaluwarsa', function (TagihanEscrowService $service) {
    $jumlah = $service->batalkanKedaluwarsa();
    $this->info("Tagihan escrow kedaluwarsa dibatalkan: {$jumlah}.");
})->purpose('Membatalkan tagihan escrow Belum Dibayar yang melewati batas setoran');

Schedule::command('tagihan:batalkan-kedaluwarsa')
    ->everyMinute()
    ->withoutOverlapping();
