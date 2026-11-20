<?php

declare(strict_types=1);

namespace App\Modules\Verifikasi\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Verifikasi\Models\PengajuanVerifikasi;
use App\Modules\Verifikasi\Requests\AjukanVerifikasiRequest;
use App\Modules\Verifikasi\Services\VerifikasiService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PengajuanVerifikasiController extends Controller
{
    public function __construct(
        private readonly VerifikasiService $service
    ) {}

    public function index(Request $request): Response
    {
        $profile = $request->user()->freelancerProfile;

        abort_unless($profile !== null, 404, 'Profil freelancer tidak ditemukan.');

        return Inertia::render('verifikasi/index', $this->service->halaman($request->user()));
    }

    public function store(AjukanVerifikasiRequest $request): RedirectResponse
    {
        Gate::authorize('create', PengajuanVerifikasi::class);

        $this->service->ajukan(
            $request->user(),
            (string) $request->validated('jalur'),
            $request->file('dokumen', [])
        );

        return redirect()
            ->route('verifikasi.index')
            ->with('success', 'Pengajuan verifikasi terkirim dan menunggu peninjauan Admin.');
    }

    public function cancel(Request $request): RedirectResponse
    {
        $pengajuan = $this->service->pengajuanAktif($request->user());

        if ($pengajuan === null) {
            throw ValidationException::withMessages([
                'status' => 'Tidak ada pengajuan aktif untuk dibatalkan.',
            ]);
        }

        Gate::authorize('cancel', $pengajuan);

        $this->service->batalkan($request->user(), $pengajuan);

        return back()->with('success', 'Pengajuan verifikasi berhasil dibatalkan.');
    }
}
