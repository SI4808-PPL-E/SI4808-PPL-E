<?php

declare(strict_types=1);

// =============================================================================
// MODUL 2 — Verifikasi & Manajemen Akun
// PIC: M. Rafsanzani (PBI-M2-01), Noval (PBI-M2-02 s.d. M2-04)
// Branch: feat/rafsan, feat/noval
// =============================================================================
// Tambahkan rute modul ini di bawah. JANGAN mengubah routes/web.php.

use App\Modules\Konfigurasi\Controllers\PengaturanSistemController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'role:Admin'])
    ->prefix('admin/konfigurasi')
    ->name('admin.konfigurasi.')
    ->group(function () {
        Route::get('/', [PengaturanSistemController::class, 'index'])->name('index');
        Route::put('/{kunci}', [PengaturanSistemController::class, 'update'])->name('update');

        Route::post('/jenis-dokumen', [PengaturanSistemController::class, 'storeJenisDokumen'])
            ->name('jenis-dokumen.store');
        Route::put('/jenis-dokumen/{jenisDokumen}', [PengaturanSistemController::class, 'updateJenisDokumen'])
            ->name('jenis-dokumen.update');
        Route::delete('/jenis-dokumen/{jenisDokumen}', [PengaturanSistemController::class, 'destroyJenisDokumen'])
            ->name('jenis-dokumen.destroy');

        Route::post('/kategori-keahlian', [PengaturanSistemController::class, 'storeKategoriKeahlian'])
            ->name('kategori-keahlian.store');
        Route::put('/kategori-keahlian/{kategoriKeahlian}', [PengaturanSistemController::class, 'updateKategoriKeahlian'])
            ->name('kategori-keahlian.update');
        Route::delete('/kategori-keahlian/{kategoriKeahlian}', [PengaturanSistemController::class, 'destroyKategoriKeahlian'])
            ->name('kategori-keahlian.destroy');
    });
