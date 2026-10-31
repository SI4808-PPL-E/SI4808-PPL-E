<?php

declare(strict_types=1);

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Profil\FreelancerProfileController;
use App\Http\Controllers\Profil\PengalamanKerjaController;
use App\Http\Controllers\Profil\PortofolioController;
use App\Http\Controllers\Profil\RiwayatPendidikanController;
use App\Http\Controllers\Proyek\MilestoneController;
use App\Http\Controllers\Proyek\ProyekController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Freelancer self-management routes (only accessible by role Freelancer)
    Route::middleware(['role:Freelancer'])->group(function () {
        Route::get('/profil/freelancer/edit', [FreelancerProfileController::class, 'edit'])
            ->name('freelancer-profile.edit');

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
        Route::post('/profil/freelancer/portofolio', [PortofolioController::class, 'store'])
            ->name('portofolio.store');

        Route::put('/profil/freelancer/portofolio/{portofolio}', [PortofolioController::class, 'update'])
            ->name('portofolio.update');

        Route::delete('/profil/freelancer/portofolio/{portofolio}', [PortofolioController::class, 'destroy'])
            ->name('portofolio.destroy');
    });

    // Public / authorized profile view and downloads
    Route::get('/profil/freelancer/{profile}/foto', [FreelancerProfileController::class, 'showPhoto'])
        ->name('freelancer-profile.public-photo');

    Route::get('/profil/freelancer/{user}', [FreelancerProfileController::class, 'show'])
        ->whereNumber('user')
        ->name('freelancer-profile.show');

    Route::get('/portofolio/{portofolio}/berkas', [PortofolioController::class, 'file'])
        ->name('portofolio.file');

    // Modul 5: Proyek & Milestone (PBI-M5-01)
    Route::get('proyek', [ProyekController::class, 'index'])->name('proyek.index');
    Route::get('proyek/{proyek}', [ProyekController::class, 'show'])->name('proyek.show');

    Route::post('proyek/{proyek}/milestone', [MilestoneController::class, 'store'])->name('proyek.milestone.store');
    Route::put('proyek/{proyek}/milestone/{milestone}', [MilestoneController::class, 'update'])->name('proyek.milestone.update');
    Route::delete('proyek/{proyek}/milestone/{milestone}', [MilestoneController::class, 'destroy'])->name('proyek.milestone.destroy');
    Route::post('proyek/{proyek}/milestone/{milestone}/done', [MilestoneController::class, 'tandaiDone'])->name('proyek.milestone.done');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
