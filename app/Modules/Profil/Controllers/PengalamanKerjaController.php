<?php

declare(strict_types=1);

namespace App\Modules\Profil\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Profil\Models\PengalamanKerja;
use App\Modules\Profil\Requests\StorePengalamanKerjaRequest;
use App\Modules\Profil\Requests\UpdatePengalamanKerjaRequest;
use App\Modules\Profil\Services\PengalamanKerjaService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class PengalamanKerjaController extends Controller
{
    public function __construct(
        protected PengalamanKerjaService $pengalamanService
    ) {}

    public function store(StorePengalamanKerjaRequest $request): RedirectResponse
    {
        $profile = $request->user()->freelancerProfile;
        abort_unless($profile, 404);

        $this->pengalamanService->create($profile, $request->validated());

        return back()->with('success', 'Pengalaman kerja berhasil ditambahkan.');
    }

    public function update(
        UpdatePengalamanKerjaRequest $request,
        PengalamanKerja $pengalaman
    ): RedirectResponse {
        $this->pengalamanService->update($pengalaman, $request->validated());

        return back()->with('success', 'Pengalaman kerja berhasil diperbarui.');
    }

    public function destroy(Request $request, PengalamanKerja $pengalaman): RedirectResponse
    {
        Gate::authorize('delete', $pengalaman);

        $this->pengalamanService->delete($pengalaman);

        return back()->with('success', 'Pengalaman kerja berhasil dihapus.');
    }
}
