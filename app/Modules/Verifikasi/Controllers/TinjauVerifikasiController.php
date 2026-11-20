<?php

declare(strict_types=1);

namespace App\Modules\Verifikasi\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Verifikasi\Enums\StatusPengajuan;
use App\Modules\Verifikasi\Models\PengajuanVerifikasi;
use App\Modules\Verifikasi\Requests\IndexPengajuanRequest;
use App\Modules\Verifikasi\Requests\SetujuiVerifikasiRequest;
use App\Modules\Verifikasi\Requests\TolakVerifikasiRequest;
use App\Modules\Verifikasi\Requests\UbahTingkatVerifikasiRequest;
use App\Modules\Verifikasi\Services\TinjauVerifikasiService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class TinjauVerifikasiController extends Controller
{
    public function __construct(
        private readonly TinjauVerifikasiService $service
    ) {}

    public function index(IndexPengajuanRequest $request): Response
    {
        $status = $request->filled('status')
            ? StatusPengajuan::from($request->validated('status'))
            : null;

        return Inertia::render('admin/verifikasi/index', [
            'pengajuan' => $this->service->antrean($status),
            'ringkasan' => $this->service->ringkasanStatus(),
            'filter' => ['status' => $status?->value],
        ]);
    }

    public function show(PengajuanVerifikasi $pengajuanVerifikasi): Response
    {
        return Inertia::render('admin/verifikasi/show', $this->service->detail($pengajuanVerifikasi));
    }

    public function setujui(SetujuiVerifikasiRequest $request, PengajuanVerifikasi $pengajuanVerifikasi): RedirectResponse
    {
        $this->service->setujui(
            $request->user(),
            $pengajuanVerifikasi,
            (int) $request->validated('tingkat_id')
        );

        return back()->with('success', 'Pengajuan disetujui dan tingkat freelancer telah ditetapkan.');
    }

    public function tolak(TolakVerifikasiRequest $request, PengajuanVerifikasi $pengajuanVerifikasi): RedirectResponse
    {
        $this->service->tolak(
            $request->user(),
            $pengajuanVerifikasi,
            (string) $request->validated('alasan')
        );

        return back()->with('success', 'Pengajuan ditolak. Alasan penolakan tersimpan pada riwayat.');
    }

    public function ubahTingkat(UbahTingkatVerifikasiRequest $request, PengajuanVerifikasi $pengajuanVerifikasi): RedirectResponse
    {
        $this->service->ubahTingkat(
            $request->user(),
            $pengajuanVerifikasi,
            (int) $request->validated('tingkat_id')
        );

        return back()->with('success', 'Tingkat pengalaman freelancer diperbarui.');
    }
}
