<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Controllers;

use App\Modules\Lamaran\Enums\StatusLamaran;
use App\Modules\Lamaran\Models\CatatanPelamar;
use App\Modules\Lamaran\Models\Lamaran;
use App\Modules\Lamaran\Requests\DeleteCatatanPelamarRequest;
use App\Modules\Lamaran\Requests\IndexPelamarRequest;
use App\Modules\Lamaran\Requests\StoreCatatanPelamarRequest;
use App\Modules\Lamaran\Requests\UpdateCatatanPelamarRequest;
use App\Modules\Lamaran\Requests\UpdateStatusLamaranRequest;
use App\Modules\Lamaran\Services\SeleksiPelamarService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class SeleksiPelamarController
{
    public function daftarLowongan(Request $request, SeleksiPelamarService $service): Response
    {
        Gate::authorize('viewApplicantLowongan', Lamaran::class);
        $request->user()->loadMissing('klienProfile');

        return Inertia::render('lamaran/pelamar/lowongan-index', [
            'lowongans' => $service->daftarLowonganKlien((int) $request->user()->klienProfile->getKey()),
        ]);
    }

    public function index(
        IndexPelamarRequest $request,
        int $lowonganId,
        SeleksiPelamarService $service
    ): Response {
        Gate::authorize('viewApplicants', [Lamaran::class, $lowonganId]);
        $lamarans = $service->daftarPelamar($lowonganId, $request->validated('status'));
        $selectedPelamar = null;

        if ($lamaranPertama = $lamarans->items()[0] ?? null) {
            $lamaran = Lamaran::query()
                ->where('lowongan_id', $lowonganId)
                ->findOrFail($lamaranPertama['id']);
            $request->user()->loadMissing('klienProfile');
            $selectedPelamar = $service->detailPelamar(
                $lamaran,
                (int) ($request->user()->klienProfile?->getKey() ?? 0)
            );
        }

        return Inertia::render('lamaran/pelamar/index', [
            'lowongan' => $service->ringkasanLowongan($lowonganId),
            'lamarans' => $lamarans,
            'statistik' => $service->statistikPelamar($lowonganId),
            'status' => $request->validated('status') ?? '',
            'selectedPelamar' => $selectedPelamar,
        ]);
    }

    public function show(
        IndexPelamarRequest $request,
        int $lowonganId,
        Lamaran $lamaran,
        SeleksiPelamarService $service
    ): Response {
        Gate::authorize('viewApplicant', [$lamaran, $lowonganId]);
        $request->user()->loadMissing('klienProfile');
        $klienProfileId = (int) ($request->user()->klienProfile?->getKey() ?? 0);

        return Inertia::render('lamaran/pelamar/show', [
            'lowongan' => $service->ringkasanLowongan($lowonganId),
            'lamarans' => $service->daftarPelamar($lowonganId, $request->validated('status')),
            'statistik' => $service->statistikPelamar($lowonganId),
            'status' => $request->validated('status') ?? '',
            'selectedPelamar' => $service->detailPelamar($lamaran, $klienProfileId),
        ]);
    }

    public function updateStatus(
        UpdateStatusLamaranRequest $request,
        int $lowonganId,
        Lamaran $lamaran,
        SeleksiPelamarService $service
    ): RedirectResponse {
        Gate::authorize('updateStatus', [$lamaran, $lowonganId]);

        $service->ubahStatus(
            $lamaran,
            StatusLamaran::from($request->validated('status')),
            (int) $request->user()->getKey()
        );

        return to_route('lamaran.pelamar.show', [
            'lowonganId' => $lowonganId,
            'lamaran' => $lamaran->getKey(),
        ]);
    }

    public function storeCatatan(
        StoreCatatanPelamarRequest $request,
        int $lowonganId,
        Lamaran $lamaran,
        SeleksiPelamarService $service
    ): RedirectResponse {
        Gate::authorize('create', [CatatanPelamar::class, $lamaran, $lowonganId]);
        $request->user()->loadMissing('klienProfile');

        $service->buatCatatan(
            $lamaran,
            (int) $request->user()->klienProfile?->getKey(),
            $request->validated('isi'),
            (int) $request->user()->getKey()
        );

        return to_route('lamaran.pelamar.show', [
            'lowonganId' => $lowonganId,
            'lamaran' => $lamaran->getKey(),
        ]);
    }

    public function updateCatatan(
        UpdateCatatanPelamarRequest $request,
        int $lowonganId,
        Lamaran $lamaran,
        CatatanPelamar $catatan,
        SeleksiPelamarService $service
    ): RedirectResponse {
        Gate::authorize('update', [$catatan, $lamaran, $lowonganId]);

        $service->ubahCatatan(
            $catatan,
            $request->validated('isi'),
            (int) $request->user()->getKey()
        );

        return to_route('lamaran.pelamar.show', [
            'lowonganId' => $lowonganId,
            'lamaran' => $lamaran->getKey(),
        ]);
    }

    public function destroyCatatan(
        DeleteCatatanPelamarRequest $request,
        int $lowonganId,
        Lamaran $lamaran,
        CatatanPelamar $catatan,
        SeleksiPelamarService $service
    ): RedirectResponse {
        Gate::authorize('delete', [$catatan, $lamaran, $lowonganId]);

        $service->hapusCatatan($catatan, (int) $request->user()->getKey());

        return to_route('lamaran.pelamar.show', [
            'lowonganId' => $lowonganId,
            'lamaran' => $lamaran->getKey(),
        ]);
    }
}
