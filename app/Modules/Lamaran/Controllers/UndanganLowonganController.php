<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Controllers;

use App\Models\User;
use App\Modules\Lamaran\Enums\StatusUndanganLowongan;
use App\Modules\Lamaran\Models\UndanganLowongan;
use App\Modules\Lamaran\Requests\IndexUndanganLowonganRequest;
use App\Modules\Lamaran\Requests\RespondUndanganLowonganRequest;
use App\Modules\Lamaran\Requests\StoreUndanganLowonganRequest;
use App\Modules\Lamaran\Requests\UpdateUndanganLowonganRequest;
use App\Modules\Lamaran\Services\UndanganLowonganService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class UndanganLowonganController
{
    public function buat(
        Request $request,
        User $freelancer,
        UndanganLowonganService $service
    ): Response {
        Gate::authorize('create', UndanganLowongan::class);
        $request->user()->loadMissing('klienProfile');

        return Inertia::render('lamaran/undangan/buat', [
            'freelancer' => $service->freelancerUntukDiundang($freelancer),
            'lowongans' => $service->daftarLowonganAktifKlien(
                (int) $request->user()->klienProfile->getKey()
            ),
        ]);
    }

    public function terkirim(
        IndexUndanganLowonganRequest $request,
        UndanganLowonganService $service
    ): Response {
        Gate::authorize('viewSent', UndanganLowongan::class);
        $request->user()->loadMissing('klienProfile');
        $status = $request->validated('status');

        return Inertia::render('lamaran/undangan/terkirim', [
            'undangans' => $service->daftarTerkirim(
                (int) $request->user()->klienProfile->getKey(),
                $status === null ? null : StatusUndanganLowongan::from($status),
                $request->validated('lowongan_id') === null
                    ? null
                    : (int) $request->validated('lowongan_id')
            ),
            'lowongans' => $service->daftarLowonganKlien(
                (int) $request->user()->klienProfile->getKey()
            ),
            'status' => $status ?? '',
            'lowonganId' => $request->validated('lowongan_id') ?? '',
        ]);
    }

    public function masuk(
        IndexUndanganLowonganRequest $request,
        UndanganLowonganService $service
    ): Response {
        Gate::authorize('viewIncoming', UndanganLowongan::class);
        $request->user()->loadMissing('freelancerProfile');
        $status = $request->validated('status');

        return Inertia::render('lamaran/undangan/masuk', [
            'undangans' => $service->daftarMasuk(
                (int) $request->user()->freelancerProfile->getKey(),
                $status === null ? null : StatusUndanganLowongan::from($status)
            ),
            'status' => $status ?? '',
        ]);
    }

    public function store(
        StoreUndanganLowonganRequest $request,
        UndanganLowonganService $service
    ): RedirectResponse {
        Gate::authorize('create', UndanganLowongan::class);
        $request->user()->loadMissing('klienProfile');
        $validated = $request->validated();

        $service->kirim(
            (int) $request->user()->klienProfile->getKey(),
            (int) $validated['lowongan_id'],
            (int) $validated['freelancer_profile_id'],
            $validated['pesan'],
            (int) $request->user()->getKey()
        );

        return to_route('lamaran.undangan.terkirim');
    }

    public function update(
        UpdateUndanganLowonganRequest $request,
        UndanganLowongan $undangan,
        UndanganLowonganService $service
    ): RedirectResponse {
        Gate::authorize('update', $undangan);

        $service->ubahPesan(
            $undangan,
            (int) $request->user()->klienProfile?->getKey(),
            $request->validated('pesan'),
            (int) $request->user()->getKey()
        );

        return to_route('lamaran.undangan.terkirim');
    }

    public function destroy(
        Request $request,
        UndanganLowongan $undangan,
        UndanganLowonganService $service
    ): RedirectResponse {
        Gate::authorize('delete', $undangan);

        $service->batalkan(
            $undangan,
            (int) $request->user()->klienProfile?->getKey(),
            (int) $request->user()->getKey()
        );

        return to_route('lamaran.undangan.terkirim');
    }

    public function terima(
        Request $request,
        UndanganLowongan $undangan,
        UndanganLowonganService $service
    ): RedirectResponse {
        Gate::authorize('respond', $undangan);

        $service->terima(
            $undangan,
            (int) $request->user()->freelancerProfile?->getKey(),
            (int) $request->user()->getKey()
        );

        return to_route('lamaran.create', ['lowongan_id' => $undangan->lowongan_id]);
    }

    public function tolak(
        RespondUndanganLowonganRequest $request,
        UndanganLowongan $undangan,
        UndanganLowonganService $service
    ): RedirectResponse {
        Gate::authorize('respond', $undangan);

        $service->tolak(
            $undangan,
            (int) $request->user()->freelancerProfile?->getKey(),
            $request->validated('alasan_tolak'),
            (int) $request->user()->getKey()
        );

        return to_route('lamaran.undangan.masuk');
    }
}
