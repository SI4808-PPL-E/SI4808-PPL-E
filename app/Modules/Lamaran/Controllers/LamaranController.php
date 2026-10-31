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
    public function index(IndexLamaranRequest $request): Response
    {
        $profile = $request->user()->loadMissing('freelancerProfile')->freelancerProfile;
        $lamarans = Lamaran::query()
            ->where('freelancer_profile_id', $profile?->getKey() ?? 0)
            ->when(
                $request->validated('status'),
                fn ($query, string $status) => $query->where('status', $status)
            )
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('modul4/index', [
            'lamarans' => $lamarans,
            'status' => $request->validated('status') ?? '',
        ]);
    }

    public function create(Request $request, LamaranService $service): Response
    {
        // TODO: load the lowongan detail after Modul 3 exposes its model and route.
        $user = $request->user();
        $user->loadMissing('freelancerProfile.tingkatPengalaman', 'freelancerProfile.portofolio');
        $profile = $user->freelancerProfile;
        $nowWib = now('Asia/Jakarta')->copy();
        $quota = $service->ringkasanKuota($profile);

        return Inertia::render('modul4/create', [
            'lowonganId' => $request->query('lowongan_id'),
            'quota' => [
                ...$quota,
                'reset_at' => $nowWib->copy()->startOfDay()->addDay()->utc()->toIso8601String(),
            ],
            'freelancer' => [
                'name' => $user->name,
                'status_verifikasi' => $profile?->status_verifikasi,
            ],
            'portofolio' => ($profile?->portofolio ?? collect())
                ->map(fn ($item) => [
                    'id' => $item->id,
                    'judul' => $item->judul,
                    'deskripsi' => $item->deskripsi,
                ])
                ->values()
                ->all() ?? [],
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
