<?php

use App\Http\Controllers\Proyek\MilestoneController;
use App\Http\Controllers\Proyek\ProyekController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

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
