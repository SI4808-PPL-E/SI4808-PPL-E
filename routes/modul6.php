<?php

declare(strict_types=1);

// =============================================================================
// MODUL 6 — Pengumuman, Reputasi, Escrow, dan Dompet
// PIC: I Gede Satriya Pradnya Wiguna (M6-01..05)
// Branch: feat/satriya
// PBI: M6-01 (Pengumuman), M6-02 (Ulasan & Rating),
//      M6-03 (Tagihan & Setoran Escrow), M6-04 (Pelepasan Dana & Dompet),
//      M6-05 (Laporan Kendala)
// =============================================================================
// Tambahkan rute modul ini di bawah. JANGAN mengubah routes/web.php.

use App\Modules\Pembayaran\Controllers\AdminDompetController;
use App\Modules\Pembayaran\Controllers\AdminEscrowController;
use App\Modules\Pembayaran\Controllers\DompetController;
use App\Modules\Pembayaran\Controllers\TagihanController;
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

    // PBI-M6-03 — Tagihan escrow: Klien & Freelancer melihat miliknya (UC-28)
    Route::middleware(['role:Klien,Freelancer'])->group(function () {
        Route::get('/tagihan', [TagihanController::class, 'index'])->name('tagihan.index');
        Route::get('/tagihan/{invoice}', [TagihanController::class, 'show'])->name('tagihan.show');
    });

    // PBI-M6-03 — Setor dana escrow (UC-29) dan batalkan tagihan (UC-28), khusus Klien
    Route::middleware(['role:Klien'])->group(function () {
        Route::post('/tagihan/{invoice}/setor', [TagihanController::class, 'setor'])->name('tagihan.setor');
        Route::patch('/tagihan/{invoice}/batal', [TagihanController::class, 'batal'])->name('tagihan.batal');
    });

    // PBI-M6-03 — Pemantauan escrow (khusus Admin, read-only)
    Route::middleware(['role:Admin'])->group(function () {
        Route::get('/admin/escrow', [AdminEscrowController::class, 'index'])->name('admin.escrow.index');
    });

    // PBI-M6-04 — Dompet virtual Freelancer: saldo, riwayat mutasi, tarik saldo (UC-30).
    // Catatan: routes/modul1.php masih punya placeholder GET /dompet (nama 'dompet');
    // rute ini menimpanya karena modul6 dimuat belakangan. Placeholder menunggu dihapus PIC Modul 1.
    Route::middleware(['role:Freelancer'])->group(function () {
        Route::get('/dompet', [DompetController::class, 'index'])->name('dompet.index');
        Route::post('/dompet/tarik', [DompetController::class, 'tarik'])->name('dompet.tarik');
    });

    // PBI-M6-04 — Pemantauan dompet dan pelepasan dana (khusus Admin, read-only)
    Route::middleware(['role:Admin'])
        ->prefix('admin/dompet')
        ->name('admin.dompet.')
        ->group(function () {
            Route::get('/', [AdminDompetController::class, 'index'])->name('index');
            Route::get('/{dompet}', [AdminDompetController::class, 'show'])->whereNumber('dompet')->name('show');
        });
});
