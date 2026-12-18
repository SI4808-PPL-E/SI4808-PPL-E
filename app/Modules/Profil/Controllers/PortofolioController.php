<?php

declare(strict_types=1);

namespace App\Modules\Profil\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Profil\Models\Portofolio;
use App\Modules\Profil\Requests\StorePortofolioRequest;
use App\Modules\Profil\Requests\UpdatePortofolioRequest;
use App\Modules\Profil\Services\PortofolioService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PortofolioController extends Controller
{
    public function __construct(
        protected PortofolioService $portofolioService
    ) {}

    /**
     * Menampilkan halaman pengelolaan portofolio freelancer (PBI-M1-03).
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $profile = $user->freelancerProfile;

        abort_unless($profile, 404, 'Profil freelancer tidak ditemukan.');

        $profile->load([
            'portofolio' => fn ($q) => $q->latest(),
            'tingkatPengalaman',
        ]);

        return Inertia::render('profil/freelancer/portofolio', [
            'profile' => [
                'id' => $profile->id,
                'user_id' => $profile->user_id,
                'name' => $user->name,
                'email' => $user->email,
                'bio' => $profile->bio,
                'foto_path' => $profile->foto_path,
                'status_verifikasi' => $profile->status_verifikasi,
                'is_terverifikasi' => $profile->isTerverifikasi(),
                'total_bulan_pengalaman' => $profile->total_bulan_pengalaman,
                'tingkat_pengalaman' => $profile->tingkatPengalaman?->nama ?? null,
            ],
            'portofolio' => $profile->portofolio->map(fn ($item) => $this->portofolioService->serializeItem($item))->values(),
        ]);
    }

    public function store(StorePortofolioRequest $request): RedirectResponse
    {
        $profile = $request->user()->freelancerProfile;
        abort_unless($profile, 404);

        $this->portofolioService->create(
            profile: $profile,
            data: $request->validated(),
            file: $request->file('berkas')
        );

        return back()->with('success', 'Item portofolio berhasil ditambahkan.');
    }

    public function update(
        UpdatePortofolioRequest $request,
        Portofolio $portofolio
    ): RedirectResponse {
        $this->portofolioService->update(
            portofolio: $portofolio,
            data: $request->validated(),
            file: $request->file('berkas'),
            removeFile: $request->boolean('remove_berkas')
        );

        return back()->with('success', 'Item portofolio berhasil diperbarui.');
    }

    public function destroy(Request $request, Portofolio $portofolio): RedirectResponse
    {
        Gate::authorize('delete', $portofolio);

        $this->portofolioService->delete($portofolio);

        return back()->with('success', 'Item portofolio berhasil dihapus.');
    }

    public function file(Portofolio $portofolio): StreamedResponse
    {
        Gate::authorize('view', $portofolio);

        return $this->portofolioService->getFileResponse($portofolio);
    }
}
