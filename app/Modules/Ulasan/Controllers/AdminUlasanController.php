<?php

declare(strict_types=1);

namespace App\Modules\Ulasan\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Ulasan\Models\Ulasan;
use App\Modules\Ulasan\Services\UlasanService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class AdminUlasanController extends Controller
{
    public function __construct(
        protected UlasanService $ulasanService
    ) {}

    public function index(): Response
    {
        Gate::authorize('viewAny', Ulasan::class);

        $ulasan = $this->ulasanService
            ->daftarAdmin()
            ->through(fn (Ulasan $u) => [
                'id' => $u->id,
                'proyek_id' => $u->proyek_id,
                'pemberi' => $u->pemberi?->name ?? 'Pengguna',
                'penerima' => $u->penerima?->name ?? 'Pengguna',
                'rating' => $u->rating,
                'komentar' => $u->komentar,
                'dikirim' => $u->created_at?->toDateString(),
            ]);

        return Inertia::render('admin/ulasan/index', [
            'ulasan' => $ulasan,
        ]);
    }

    public function destroy(Request $request, Ulasan $ulasan): RedirectResponse
    {
        Gate::authorize('delete', $ulasan);

        $this->ulasanService->hapusModerasi($request->user(), $ulasan);

        return back()->with('success', 'Ulasan berhasil dihapus (moderasi).');
    }
}
