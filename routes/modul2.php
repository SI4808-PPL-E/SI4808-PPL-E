<?php

declare(strict_types=1);

// =============================================================================
// MODUL 2 — Verifikasi & Manajemen Akun
// PIC: M. Rafsanzani (PBI-M2-01), Noval (PBI-M2-02 s.d. M2-04)
// Branch: feat/rafsan, feat/noval
// =============================================================================
// Tambahkan rute modul ini di bawah. JANGAN mengubah routes/web.php.

use App\Modules\Konfigurasi\Controllers\PengaturanSistemController;
use App\Modules\Verifikasi\Controllers\DokumenVerifikasiController;
use App\Modules\Verifikasi\Controllers\KelolaAkunController;
use App\Modules\Verifikasi\Controllers\PengajuanVerifikasiController;
use App\Modules\Verifikasi\Controllers\TinjauVerifikasiController;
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

// KE-15 — Tinjau verifikasi, klasifikasi tingkat, dan kelola akun (Noval)
Route::middleware(['auth', 'role:Admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/verifikasi', [TinjauVerifikasiController::class, 'index'])->name('verifikasi.index');
        Route::get('/verifikasi/{pengajuanVerifikasi}', [TinjauVerifikasiController::class, 'show'])
            ->whereNumber('pengajuanVerifikasi')
            ->name('verifikasi.show');
        Route::post('/verifikasi/{pengajuanVerifikasi}/setujui', [TinjauVerifikasiController::class, 'setujui'])
            ->whereNumber('pengajuanVerifikasi')
            ->name('verifikasi.setujui');
        Route::post('/verifikasi/{pengajuanVerifikasi}/tolak', [TinjauVerifikasiController::class, 'tolak'])
            ->whereNumber('pengajuanVerifikasi')
            ->name('verifikasi.tolak');
        Route::put('/verifikasi/{pengajuanVerifikasi}/tingkat', [TinjauVerifikasiController::class, 'ubahTingkat'])
            ->whereNumber('pengajuanVerifikasi')
            ->name('verifikasi.tingkat');

        Route::get('/dokumen', [DokumenVerifikasiController::class, 'index'])->name('dokumen.index');
        Route::get('/dokumen/{dokumenVerifikasi}/unduh', [DokumenVerifikasiController::class, 'unduh'])
            ->whereNumber('dokumenVerifikasi')
            ->name('dokumen.unduh');
        Route::delete('/dokumen/{dokumenVerifikasi}', [DokumenVerifikasiController::class, 'hapus'])
            ->whereNumber('dokumenVerifikasi')
            ->name('dokumen.hapus');

        Route::get('/pengguna', [KelolaAkunController::class, 'index'])->name('pengguna.index');
        Route::put('/pengguna/{user}/status', [KelolaAkunController::class, 'ubahStatus'])
            ->whereNumber('user')
            ->name('pengguna.status');
    });

// KE-12 — Pengajuan dan pembatalan verifikasi oleh Freelancer (Rafsanzani)
Route::middleware(['auth', 'role:Freelancer'])
    ->prefix('verifikasi')
    ->name('verifikasi.')
    ->group(function () {
        Route::get('/', [PengajuanVerifikasiController::class, 'index'])->name('index');
        Route::post('/', [PengajuanVerifikasiController::class, 'store'])->name('store');
        Route::post('/batal', [PengajuanVerifikasiController::class, 'cancel'])->name('batal');
    });
