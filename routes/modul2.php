<?php

declare(strict_types=1);

// =============================================================================
// MODUL 2 — Verifikasi & Manajemen Akun
// PIC: M. Rafsanzani (PBI-M2-01), Noval (PBI-M2-02 s.d. M2-05)
// Branch: feat/rafsan, feat/noval
// =============================================================================
// Tambahkan rute modul ini di bawah. JANGAN mengubah routes/web.php.

use App\Modules\Analitik\Controllers\AnalitikController;
use App\Modules\Keahlian\Controllers\ProfilKeahlianCvController;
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
        Route::put('/tingkat/{tingkat}', [PengaturanSistemController::class, 'updateTingkat'])
            ->whereNumber('tingkat')
            ->name('tingkat.update');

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

        Route::post('/keahlian', [PengaturanSistemController::class, 'storeKeahlian'])
            ->name('keahlian.store');
        Route::put('/keahlian/{keahlian}', [PengaturanSistemController::class, 'updateKeahlian'])
            ->name('keahlian.update');
        Route::delete('/keahlian/{keahlian}', [PengaturanSistemController::class, 'destroyKeahlian'])
            ->name('keahlian.destroy');
    });

// PBI-M2-05 - Skill tags dan CV privat Freelancer (Noval, KE-29)
Route::middleware(['auth', 'role:Freelancer'])
    ->prefix('profil/freelancer/keahlian-cv')
    ->name('freelancer-profile.keahlian-cv.')
    ->group(function () {
        Route::get('/', [ProfilKeahlianCvController::class, 'index'])->name('index');
        Route::put('/skills', [ProfilKeahlianCvController::class, 'updateSkills'])->name('skills.update');
        Route::post('/cv', [ProfilKeahlianCvController::class, 'uploadCv'])->name('cv.upload');
        Route::delete('/cv', [ProfilKeahlianCvController::class, 'deleteCv'])->name('cv.destroy');
    });

Route::middleware('auth')
    ->get('/profil/freelancer/{profile}/cv', [ProfilKeahlianCvController::class, 'downloadCv'])
    ->whereNumber('profile')
    ->name('freelancer-profile.cv.download');

// KE-25 — Analitik dan laporan tersimpan Admin (Noval)
Route::middleware(['auth', 'role:Admin'])
    ->prefix('admin/analitik')
    ->name('admin.analitik.')
    ->group(function () {
        Route::get('/', [AnalitikController::class, 'index'])->name('index');
        Route::get('/ekspor', [AnalitikController::class, 'ekspor'])->name('ekspor');
        Route::post('/laporan', [AnalitikController::class, 'simpan'])->name('laporan.simpan');
        Route::get('/laporan/{laporanTersimpan}', [AnalitikController::class, 'bukaLaporan'])
            ->whereNumber('laporanTersimpan')
            ->name('laporan.buka');
        Route::put('/laporan/{laporanTersimpan}', [AnalitikController::class, 'perbarui'])
            ->whereNumber('laporanTersimpan')
            ->name('laporan.perbarui');
        Route::delete('/laporan/{laporanTersimpan}', [AnalitikController::class, 'hapus'])
            ->whereNumber('laporanTersimpan')
            ->name('laporan.hapus');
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
