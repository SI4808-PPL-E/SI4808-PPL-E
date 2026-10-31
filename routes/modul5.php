<?php

declare(strict_types=1);

// =============================================================================
// MODUL 5 — Workspace & Komunikasi Proyek
// PIC: Galih Hirpana (feat/galih)
// PBI: M5-01 (Milestone & Task), M5-02 (Bukti Kerja), M5-03 (Diskusi)
// =============================================================================
// Tambahkan rute modul ini di bawah. JANGAN mengubah routes/web.php.

use App\Modules\Proyek\Controllers\MilestoneController;
use App\Modules\Proyek\Controllers\ProyekController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth'])->group(function () {
    // PBI-M5-01: Daftar proyek dan workspace milestone/task
    Route::get('proyek', [ProyekController::class, 'index'])->name('proyek.index');
    Route::get('proyek/{proyek}', [ProyekController::class, 'show'])->name('proyek.show');

    Route::post('proyek/{proyek}/milestone', [MilestoneController::class, 'store'])->name('proyek.milestone.store');
    Route::put('proyek/{proyek}/milestone/{milestone}', [MilestoneController::class, 'update'])->name('proyek.milestone.update');
    Route::delete('proyek/{proyek}/milestone/{milestone}', [MilestoneController::class, 'destroy'])->name('proyek.milestone.destroy');
    Route::post('proyek/{proyek}/milestone/{milestone}/done', [MilestoneController::class, 'tandaiDone'])->name('proyek.milestone.done');
});
