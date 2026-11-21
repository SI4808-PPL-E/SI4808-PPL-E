<?php

declare(strict_types=1);

// =============================================================================
// MODUL 1 — Profil & Portofolio
// PIC: M. Rafsanzani (feat/rafsan)
// PBI: M1-01 (Profil Freelancer), M1-02 (Pendidikan & Pengalaman),
//      M1-03 (Portofolio), M2-01 (Verifikasi Dokumen)
// =============================================================================
// Tambahkan rute modul ini di bawah. JANGAN mengubah routes/web.php.

use App\Modules\Profil\Controllers\FreelancerProfileController;
use App\Modules\Profil\Controllers\KlienProfileController;
use App\Modules\Profil\Controllers\PengalamanKerjaController;
use App\Modules\Profil\Controllers\PortofolioController;
use App\Modules\Profil\Controllers\RiwayatPendidikanController;
use App\Modules\Shared\Enums\Role;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth'])->group(function () {
    // Freelancer self-management routes (only accessible by role Freelancer)
    Route::middleware(['role:Freelancer'])->group(function () {
        Route::get('/profil/freelancer/edit', [FreelancerProfileController::class, 'edit'])
            ->name('freelancer-profile.edit');

        Route::get('/profil/freelancer/pendidikan-pengalaman', [FreelancerProfileController::class, 'pendidikanPengalaman'])
            ->name('freelancer-profile.pendidikan-pengalaman');

        Route::put('/profil/freelancer', [FreelancerProfileController::class, 'update'])
            ->name('freelancer-profile.update');

        Route::delete('/profil/freelancer/foto', [FreelancerProfileController::class, 'destroyPhoto'])
            ->name('freelancer-profile.photo.destroy');

        Route::get('/profil/freelancer/foto/saya', [FreelancerProfileController::class, 'photo'])
            ->name('freelancer-profile.photo');

        // CRUD Riwayat Pendidikan
        Route::post('/profil/freelancer/pendidikan', [RiwayatPendidikanController::class, 'store'])
            ->name('riwayat-pendidikan.store');

        Route::put('/profil/freelancer/pendidikan/{pendidikan}', [RiwayatPendidikanController::class, 'update'])
            ->name('riwayat-pendidikan.update');

        Route::delete('/profil/freelancer/pendidikan/{pendidikan}', [RiwayatPendidikanController::class, 'destroy'])
            ->name('riwayat-pendidikan.destroy');

        // CRUD Pengalaman Kerja
        Route::post('/profil/freelancer/pengalaman', [PengalamanKerjaController::class, 'store'])
            ->name('pengalaman-kerja.store');

        Route::put('/profil/freelancer/pengalaman/{pengalaman}', [PengalamanKerjaController::class, 'update'])
            ->name('pengalaman-kerja.update');

        Route::delete('/profil/freelancer/pengalaman/{pengalaman}', [PengalamanKerjaController::class, 'destroy'])
            ->name('pengalaman-kerja.destroy');

        // CRUD Portofolio
        Route::get('/profil/freelancer/portofolio', [PortofolioController::class, 'index'])
            ->name('portofolio.index');

        Route::post('/profil/freelancer/portofolio', [PortofolioController::class, 'store'])
            ->name('portofolio.store');

        Route::put('/profil/freelancer/portofolio/{portofolio}', [PortofolioController::class, 'update'])
            ->name('portofolio.update');

        Route::delete('/profil/freelancer/portofolio/{portofolio}', [PortofolioController::class, 'destroy'])
            ->name('portofolio.destroy');
    });

    // Convenience redirects
    Route::get('/profil', function (Request $request) {
        if ($request->user()?->role === Role::FREELANCER) {
            return redirect()->route('freelancer-profile.edit');
        }

        return redirect()->route('profile.edit');
    })->name('profil');

    Route::get('/dompet', function () {
        return redirect()->route('dashboard');
    })->name('dompet');

    // Public / authorized profile view and downloads
    Route::get('/profil/freelancer/{profile}/foto', [FreelancerProfileController::class, 'showPhoto'])
        ->name('freelancer-profile.public-photo');

    Route::get('/profil/freelancer/{user}', [FreelancerProfileController::class, 'show'])
        ->whereNumber('user')
        ->name('freelancer-profile.show');

    Route::get('/profil/klien/{klienProfile}', [KlienProfileController::class, 'show'])
        ->whereNumber('klienProfile')
        ->name('klien-profile.show');

    Route::get('/portofolio/{portofolio}/berkas', [PortofolioController::class, 'file'])
        ->name('portofolio.file');
});
