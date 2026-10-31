<?php

declare(strict_types=1);

namespace App\Modules\Profil\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Profil\Models\RiwayatPendidikan;
use App\Modules\Profil\Requests\StoreRiwayatPendidikanRequest;
use App\Modules\Profil\Requests\UpdateRiwayatPendidikanRequest;
use App\Modules\Profil\Services\RiwayatPendidikanService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class RiwayatPendidikanController extends Controller
{
    public function __construct(
        protected RiwayatPendidikanService $pendidikanService
    ) {}

    public function store(StoreRiwayatPendidikanRequest $request): RedirectResponse
    {
        $profile = $request->user()->freelancerProfile;
        abort_unless($profile, 404);

        $this->pendidikanService->create($profile, $request->validated());

        return back()->with('success', 'Riwayat pendidikan berhasil ditambahkan.');
    }

    public function update(
        UpdateRiwayatPendidikanRequest $request,
        RiwayatPendidikan $pendidikan
    ): RedirectResponse {
        $this->pendidikanService->update($pendidikan, $request->validated());

        return back()->with('success', 'Riwayat pendidikan berhasil diperbarui.');
    }

    public function destroy(Request $request, RiwayatPendidikan $pendidikan): RedirectResponse
    {
        Gate::authorize('delete', $pendidikan);

        $this->pendidikanService->delete($pendidikan);

        return back()->with('success', 'Riwayat pendidikan berhasil dihapus.');
    }
}
