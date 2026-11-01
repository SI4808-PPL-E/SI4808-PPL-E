<?php

declare(strict_types=1);

// =============================================================================
// MODUL 3 — Cari Talenta & Lowongan Kerja
// PIC: Dawai (feat/dawai)
// PBI: M3-01 (Kelola Lowongan), M3-02 (Cari Talenta), M3-03 (Lamaran Karier)
// =============================================================================
// Tambahkan rute modul ini di bawah. JANGAN mengubah routes/web.php.

use App\Modules\Lowongan\Controllers\JobController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth'])->group(function () {
    // Rute Klien: Manajemen Lowongan (PBI-M3-01 / UC-11)
    Route::middleware(['role:Klien'])->group(function () {
        Route::get('/lowongan/buat', [JobController::class, 'create'])->name('lowongan.create');
        Route::post('/lowongan', [JobController::class, 'store'])->name('lowongan.store');
    });
});
