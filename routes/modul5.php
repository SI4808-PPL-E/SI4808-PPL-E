<?php

declare(strict_types=1);

// =============================================================================
// MODUL 5 — Workspace & Komunikasi Proyek
// PIC: Galih Hirpana (feat/galih)
// PBI: M5-01 (Milestone & Task), M5-02 (Bukti Kerja), M5-03 (Diskusi)
// =============================================================================
// Tambahkan rute modul ini di bawah. JANGAN mengubah routes/web.php.

use App\Modules\Proyek\Controllers\DiskusiProyekController;
use App\Modules\Proyek\Controllers\MilestoneController;
use App\Modules\Proyek\Controllers\PenyelesaianProyekController;
use App\Modules\Proyek\Controllers\ProyekController;
use App\Modules\Proyek\Controllers\RencanaKerjaController;
use App\Modules\Proyek\Controllers\SubmissionController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth'])->group(function () {
    // PBI-M5-01: Daftar proyek dan workspace milestone/task
    Route::get('proyek', [ProyekController::class, 'index'])->name('proyek.index');
    Route::get('proyek/{proyek}', [ProyekController::class, 'show'])->name('proyek.show');
    Route::post('proyek/{proyek}/konfirmasi-selesai', [PenyelesaianProyekController::class, 'store'])->name('proyek.selesai');
    Route::post('proyek/{proyek}/rencana', [RencanaKerjaController::class, 'store'])->name('proyek.rencana.simpan');
    Route::post('proyek/{proyek}/rencana/ajukan', [RencanaKerjaController::class, 'ajukan'])->name('proyek.rencana.ajukan');
    Route::post('proyek/{proyek}/rencana/setujui', [RencanaKerjaController::class, 'setujui'])->name('proyek.rencana.setujui');
    Route::post('proyek/{proyek}/rencana/revisi', [RencanaKerjaController::class, 'revisi'])->name('proyek.rencana.revisi');

    Route::post('proyek/{proyek}/milestone', [MilestoneController::class, 'store'])->name('proyek.milestone.store');
    Route::scopeBindings()->group(function () {
        Route::put('proyek/{proyek}/milestone/{milestone}', [MilestoneController::class, 'update'])->name('proyek.milestone.update');
        Route::delete('proyek/{proyek}/milestone/{milestone}', [MilestoneController::class, 'destroy'])->name('proyek.milestone.destroy');
        Route::post('proyek/{proyek}/milestone/{milestone}/done', [MilestoneController::class, 'tandaiDone'])->name('proyek.milestone.done');
        Route::patch('proyek/{proyek}/milestone/{milestone}/status', [MilestoneController::class, 'ubahStatus'])->name('proyek.milestone.status');
    });

    Route::scopeBindings()
        ->prefix('proyek/{proyek}/milestone/{milestone}/bukti')
        ->name('proyek.bukti.')
        ->group(function () {
            Route::post('/', [SubmissionController::class, 'store'])->middleware('role:Freelancer')->name('store');
            Route::get('{submission}/unduh', [SubmissionController::class, 'download'])->middleware('role:Klien,Freelancer')->name('download');
            Route::post('{submission}/perbaikan', [SubmissionController::class, 'mintaPerbaikan'])->middleware('role:Klien')->name('perbaikan');
            Route::post('{submission}/terima', [SubmissionController::class, 'terima'])->middleware('role:Klien')->name('terima');
        });

    // PBI-M5-03: Diskusi proyek berulir (UC-25).
    // {pesan} bertipe DiskusiProyek; ->scopeBindings() membuat pesan milik
    // proyek lain gagal 404 saat binding (cek berdasarkan Proyek::pesans()).
    Route::post('proyek/{proyek}/diskusi', [DiskusiProyekController::class, 'kirim'])->name('proyek.diskusi.kirim');
    Route::post('proyek/{proyek}/diskusi/{pesan}/balas', [DiskusiProyekController::class, 'balas'])
        ->scopeBindings()->name('proyek.diskusi.balas');
    Route::patch('proyek/{proyek}/diskusi/{pesan}', [DiskusiProyekController::class, 'sunting'])
        ->scopeBindings()->name('proyek.diskusi.sunting');
    Route::delete('proyek/{proyek}/diskusi/{pesan}', [DiskusiProyekController::class, 'hapus'])
        ->scopeBindings()->name('proyek.diskusi.hapus');
});
