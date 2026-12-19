<?php

declare(strict_types=1);

namespace App\Modules\Lamaran\Controllers;

use App\Modules\Lamaran\Models\Lamaran;
use App\Modules\Lamaran\Requests\IndexLamaranRequest;
use App\Modules\Lamaran\Requests\StoreLamaranRequest;
use App\Modules\Lamaran\Services\LamaranService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class LamaranController
{
    public function index(IndexLamaranRequest $request, LamaranService $service): Response
    {
        $profile = $request->user()->loadMissing('freelancerProfile.tingkatPengalaman')->freelancerProfile;
        $lamarans = Lamaran::query()
            ->where('freelancer_profile_id', $profile?->getKey() ?? 0)
            ->with('lowongan:id,mode')
            ->when(
                $request->validated('status'),
                fn ($query, string $status) => $query->where('status', $status)
            )
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('lamaran/index', [
            'lamarans' => $lamarans,
            'status' => $request->validated('status') ?? '',
            'statistik' => $service->statistikLamaran($profile),
            'quota' => $service->ringkasanKuota($profile),
            'freelancer' => [
                'status_verifikasi' => $profile?->status_verifikasi ?? 'Belum Terverifikasi',
                'is_terverifikasi' => $profile?->isTerverifikasi() ?? false,
                'has_foto' => ! empty($profile?->foto_path),
            ],
        ]);
    }

    public function create(Request $request, LamaranService $service): Response
    {
        // TODO: load the lowongan detail after Modul 3 exposes its model and route.
        $user = $request->user();
        $user->loadMissing('freelancerProfile.tingkatPengalaman');
        $profile = $user->freelancerProfile;
        $quota = $service->ringkasanKuota($profile);

        return Inertia::render('lamaran/create', [
            'lowonganId' => $request->query('lowongan_id'),
            'quota' => $quota,
            'freelancer' => [
                'name' => $user->name,
                'status_verifikasi' => $profile?->status_verifikasi,
                'is_terverifikasi' => $profile?->isTerverifikasi() ?? false,
            ],
        ]);
    }

    public function store(StoreLamaranRequest $request, LamaranService $service): RedirectResponse
    {
        $service->kirim(
            profile: $request->user()->freelancerProfile,
            userId: $request->user()->id,
            data: $request->validated()
        );

        return to_route('lamaran.index')->with('success', 'Lamaran berhasil dikirim.');
    }

    public function tarik(Request $request, Lamaran $lamaran, LamaranService $service): RedirectResponse
    {
        Gate::authorize('tarik', $lamaran);

        $service->tarik($lamaran, $request->user()->id);

        return to_route('lamaran.index')->with('success', 'Lamaran berhasil ditarik.');
    }
}
