<?php

use App\Modules\Lamaran\Services\KonfirmasiLamaranService;
use App\Modules\Shared\Services\PrivateFileCleanupService;
use App\Modules\Verifikasi\Services\PenandaanDokumenVerifikasiService;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('storage:retry-private-file-cleanup', function (PrivateFileCleanupService $service) {
    try {
        $attempted = $service->retryPending();
    } catch (RuntimeException $exception) {
        $this->error($exception->getMessage());

        return 1;
    }

    $this->info("Cleanup mencoba {$attempted} berkas tertunda.");

    return 0;
})->purpose('Retry deletion of private files recorded in the cleanup outbox');

Schedule::command('storage:retry-private-file-cleanup')
    ->everyFiveMinutes()
    ->withoutOverlapping();

Artisan::command('verifikasi:mark-document-statuses', function (PenandaanDokumenVerifikasiService $service) {
    $jumlah = $service->sinkronkanPenandaan();

    $this->info(
        "Penandaan dokumen: {$jumlah['kedaluwarsa_ditandai']} kedaluwarsa, "
        ."{$jumlah['lewat_retensi_ditandai']} lewat retensi, "
        ."{$jumlah['penandaan_dihapus']} penandaan dibersihkan."
    );

    return 0;
})->purpose('Mark expired and past-retention verification documents for admin review');

Schedule::command('verifikasi:mark-document-statuses')
    ->everyFiveMinutes()
    ->withoutOverlapping();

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
