<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Proyek\Models\DiskusiProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Requests\StoreDiskusiProyekRequest;
use App\Modules\Proyek\Requests\UpdateDiskusiProyekRequest;
use App\Modules\Proyek\Services\DiskusiProyekService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

/**
 * Controller Diskusi Proyek (PBI-M5-03 / UC-25) — tipis:
 * logika bisnis di DiskusiProyekService, validasi di Form Request.
 *
 * Binding `{pesan}` bertipe DiskusiProyek dan rute memakai ->scopeBindings(),
 * sehingga pesan milik proyek lain otomatis 404 saat binding (koreksi PM).
 */
class DiskusiProyekController extends Controller
{
    public function __construct(
        protected DiskusiProyekService $diskusiService
    ) {}

    /**
     * Kirim pesan tingkat atas (partisipan proyek; Klien maupun Freelancer).
     */
    public function kirim(StoreDiskusiProyekRequest $request, Proyek $proyek): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $this->diskusiService->kirim($proyek, $user, $request->validated());

        return back()->with('success', 'Pesan berhasil dikirim.');
    }

    /**
     * Balas pesan tingkat atas (satu tingkat; membalas balasan ditolak di Service).
     */
    public function balas(StoreDiskusiProyekRequest $request, Proyek $proyek, DiskusiProyek $pesan): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $this->diskusiService->balas($pesan, $user, $request->validated());

        return back()->with('success', 'Balasan berhasil dikirim.');
    }

    /**
     * Sunting pesan milik sendiri.
     */
    public function sunting(UpdateDiskusiProyekRequest $request, Proyek $proyek, DiskusiProyek $pesan): RedirectResponse
    {
        $this->diskusiService->sunting($pesan, $request->validated());

        return back()->with('success', 'Pesan berhasil disunting.');
    }

    /**
     * Hapus pesan milik sendiri (soft delete + log aktivitas NFR-12).
     */
    public function hapus(Request $request, Proyek $proyek, DiskusiProyek $pesan): RedirectResponse
    {
        if ($request->user()->cannot('hapus', $pesan)) {
            abort(403);
        }

        $this->diskusiService->hapus($pesan, $request->user()->id);

        return back()->with('success', 'Pesan berhasil dihapus.');
    }
}
