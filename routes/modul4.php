<?php

declare(strict_types=1);

// =============================================================================
// MODUL 4 — Mode Freelance: Proyek & Lamaran
// PIC: Dimas (feat/dimas)
// PBI: M4-01 (Posting Proyek), M4-03 (Lamaran Proyek), M4-04 (Seleksi Pelamar)
// =============================================================================
// CATATAN untuk Dimas:
// Tabel `proyek` dibuat oleh Galih (Modul 5).
// - Model: App\Modules\Proyek\Models\Proyek
// - Enum:  App\Modules\Proyek\Enums\StatusProyek
// - Kolom lamaran_id saat ini nullable. Setelah tabel lamaran tersedia,
//   tambahkan migration: lamaran_id NOT NULL + FK ke tabel lamaran.
// =============================================================================
// Tambahkan rute modul ini di bawah. JANGAN mengubah routes/web.php.

use App\Modules\Lamaran\Controllers\LamaranController;
use App\Modules\Lamaran\Controllers\SeleksiPelamarController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth'])->group(function () {
    Route::middleware(['role:Freelancer'])->group(function () {
        Route::get('/lamaran', [LamaranController::class, 'index'])
            ->name('lamaran.index');

        Route::get('/lamaran/create', [LamaranController::class, 'create'])
            ->name('lamaran.create');

        Route::post('/lamaran', [LamaranController::class, 'store'])
            ->name('lamaran.store');

        Route::post('/lamaran/{lamaran}/tarik', [LamaranController::class, 'tarik'])
            ->name('lamaran.tarik');
    });

    Route::middleware(['role:Klien'])->group(function () {
        Route::get('/pelamar', [SeleksiPelamarController::class, 'daftarLowongan'])
            ->name('lamaran.pelamar.lowongan');

        Route::get('/lamaran/lowongan/{lowonganId}/pelamar', [SeleksiPelamarController::class, 'index'])
            ->name('lamaran.pelamar.index');

        Route::get('/lamaran/lowongan/{lowonganId}/pelamar/{lamaran}', [SeleksiPelamarController::class, 'show'])
            ->name('lamaran.pelamar.show');

        Route::patch('/lamaran/lowongan/{lowonganId}/pelamar/{lamaran}/status', [SeleksiPelamarController::class, 'updateStatus'])
            ->name('lamaran.pelamar.status');

        Route::post('/lamaran/lowongan/{lowonganId}/pelamar/{lamaran}/catatan', [SeleksiPelamarController::class, 'storeCatatan'])
            ->name('lamaran.pelamar.catatan.store');

        Route::put('/lamaran/lowongan/{lowonganId}/pelamar/{lamaran}/catatan/{catatan}', [SeleksiPelamarController::class, 'updateCatatan'])
            ->name('lamaran.pelamar.catatan.update');

        Route::delete('/lamaran/lowongan/{lowonganId}/pelamar/{lamaran}/catatan/{catatan}', [SeleksiPelamarController::class, 'destroyCatatan'])
            ->name('lamaran.pelamar.catatan.destroy');
    });
});
