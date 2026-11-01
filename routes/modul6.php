<?php

declare(strict_types=1);

// =============================================================================
// MODUL 6 — Pengumuman, Reputasi, Escrow, dan Dompet
// PIC: I Gede Satriya (M6-01..04), Galih Hirpana (M6-05)
// Branch: feat/satriya, feat/galih
// PBI: M6-01 (Pengumuman), M6-02 (Ulasan & Rating),
//      M6-03 (Tagihan & Setoran Escrow), M6-04 (Pelepasan Dana & Dompet),
//      M6-05 (Laporan Kendala)
// =============================================================================
// Tambahkan rute modul ini di bawah. JANGAN mengubah routes/web.php.

use App\Modules\Pengumuman\Controllers\PengumumanController;
use App\Modules\Ulasan\Controllers\AdminUlasanController;
use App\Modules\Ulasan\Controllers\UlasanController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth'])->group(function () {
    // PBI-M6-01 — Kelola pengumuman (khusus Admin)
    Route::middleware(['role:Admin'])
        ->prefix('admin/pengumuman')
        ->name('admin.pengumuman.')
        ->group(function () {
            Route::get('/', [PengumumanController::class, 'index'])->name('index');
            Route::post('/', [PengumumanController::class, 'store'])->name('store');
            Route::put('/{pengumuman}', [PengumumanController::class, 'update'])->name('update');
            Route::patch('/{pengumuman}/status', [PengumumanController::class, 'ubahStatus'])->name('status');
            Route::delete('/{pengumuman}', [PengumumanController::class, 'destroy'])->name('destroy');
        });

    // PBI-M6-01 — Banner pengumuman (disk privat, dicek lewat Policy)
    Route::get('/pengumuman/{pengumuman}/banner', [PengumumanController::class, 'banner'])
        ->name('pengumuman.banner');

    // PBI-M6-02 — Ulasan dan rating pasca-proyek (Klien & Freelancer)
    Route::middleware(['role:Klien,Freelancer'])->group(function () {
        Route::get('/ulasan', [UlasanController::class, 'index'])->name('ulasan.index');
        Route::post('/proyek/{proyek}/ulasan', [UlasanController::class, 'store'])->name('ulasan.store');
        Route::put('/ulasan/{ulasan}', [UlasanController::class, 'update'])->name('ulasan.update');
    });

    // PBI-M6-02 — Moderasi ulasan (khusus Admin, soft delete)
    Route::middleware(['role:Admin'])
        ->prefix('admin/ulasan')
        ->name('admin.ulasan.')
        ->group(function () {
            Route::get('/', [AdminUlasanController::class, 'index'])->name('index');
            Route::delete('/{ulasan}', [AdminUlasanController::class, 'destroy'])->name('destroy');
        });
});
