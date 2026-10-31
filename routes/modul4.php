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

use Illuminate\Support\Facades\Route;

// Route::middleware(['auth'])->group(function () {
//     Route::get('...', ...)->name('...');
// });
