<?php

declare(strict_types=1);

// =============================================================================
// routes/web.php — AGGREGATOR SAJA
// =============================================================================
// JANGAN tambahkan rute langsung di file ini (HOTSPOT, hanya PM yang boleh ubah).
// Tambahkan rute di file modul masing-masing:
//   routes/modul1.php  -> M. Rafsanzani
//   routes/modul2.php  -> M. Rafsanzani + Noval
//   routes/modul3.php  -> Dawai
//   routes/modul4.php  -> Dimas
//   routes/modul5.php  -> Galih
//   routes/modul6.php  -> Satriya + Galih (M6-05)
// =============================================================================

use App\Http\Controllers\DashboardController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
});

// Rute per modul — satu file per modul, tidak ada conflict
require __DIR__.'/modul1.php';
require __DIR__.'/modul2.php';
require __DIR__.'/modul3.php';
require __DIR__.'/modul4.php';
require __DIR__.'/modul5.php';
require __DIR__.'/modul6.php';

// Framework
require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
