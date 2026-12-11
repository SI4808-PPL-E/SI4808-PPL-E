<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Controllers;

use App\Modules\Lamaran\Models\Lamaran;
use App\Modules\Lamaran\Requests\KonfirmasiLamaranRequest;
use App\Modules\Lamaran\Services\KonfirmasiLamaranService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;

class KonfirmasiLamaranController
{
    public function konfirmasi(
        KonfirmasiLamaranRequest $request,
        Lamaran $lamaran,
        KonfirmasiLamaranService $service
    ): RedirectResponse {
        Gate::authorize('respondToAcceptance', $lamaran);

        $berhasil = $service->konfirmasi($lamaran, (int) $request->user()->getKey());

        return to_route('lamaran.index')->with(
            $berhasil ? 'success' : 'error',
            $berhasil
                ? 'Penerimaan lamaran berhasil dikonfirmasi.'
                : 'Batas waktu konfirmasi telah berakhir; lamaran ditutup.'
        );
    }

    public function tolak(
        KonfirmasiLamaranRequest $request,
        Lamaran $lamaran,
        KonfirmasiLamaranService $service
    ): RedirectResponse {
        Gate::authorize('respondToAcceptance', $lamaran);

        $berhasil = $service->tolak($lamaran, (int) $request->user()->getKey());

        return to_route('lamaran.index')->with(
            $berhasil ? 'success' : 'error',
            $berhasil
                ? 'Lamaran yang diterima telah ditutup.'
                : 'Batas waktu konfirmasi telah berakhir; lamaran ditutup.'
        );
    }
}
