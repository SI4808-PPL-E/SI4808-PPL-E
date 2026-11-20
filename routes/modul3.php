<?php

declare(strict_types=1);

// =============================================================================
// MODUL 3 — Cari Talenta & Lowongan Kerja
// PIC: Dawai (feat/dawai)
// PBI: M3-01 (Kelola Lowongan), M3-02 (Cari Talenta), M3-03 (Penelusuran & Bookmark)
// =============================================================================
// Tambahkan rute modul ini di bawah. JANGAN mengubah routes/web.php.

use App\Modules\Lowongan\Controllers\BookmarkController;
use App\Modules\Lowongan\Controllers\JobController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth'])->group(function () {
    // PBI-M3-01 / UC-11: Rute Klien: Manajemen Lowongan
    Route::middleware(['role:Klien'])->group(function () {
        Route::get('/lowongan/buat', [JobController::class, 'create'])->name('lowongan.create');
        Route::get('/lowongan/create', [JobController::class, 'create']);
        Route::post('/lowongan', [JobController::class, 'store'])->name('lowongan.store');
    });

    // PBI-M3-03 / UC-14: Rute Freelancer: Bookmark Lowongan Tersimpan & Catatan Strategi
    Route::middleware(['role:Freelancer'])->group(function () {
        Route::get('/lowongan/tersimpan', [BookmarkController::class, 'index'])->name('lowongan.saved');
        Route::post('/lowongan/{lowongan}/bookmark', [BookmarkController::class, 'toggle'])
            ->name('lowongan.bookmark.toggle')
            ->whereNumber('lowongan');
        Route::match(['patch', 'put'], '/lowongan/tersimpan/{bookmark}/catatan', [BookmarkController::class, 'updateCatatan'])
            ->name('lowongan.bookmark.catatan')
            ->whereNumber('bookmark');
        Route::delete('/lowongan/tersimpan/{bookmark}', [BookmarkController::class, 'destroy'])
            ->name('lowongan.bookmark.destroy')
            ->whereNumber('bookmark');
        Route::delete('/lowongan/tersimpan', [BookmarkController::class, 'destroyAll'])
            ->name('lowongan.bookmark.destroyAll');
    });

    // PBI-M3-03 / UC-13: Penelusuran & Rincian Lowongan (Terbuka untuk Freelancer & Klien)
    Route::get('/lowongan', [JobController::class, 'index'])->name('lowongan.index');
    Route::get('/lowongan/{lowongan}', [JobController::class, 'show'])
        ->name('lowongan.show')
        ->whereNumber('lowongan');
});
