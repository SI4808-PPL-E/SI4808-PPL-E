<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Requests\AjukanRencanaKerjaRequest;
use App\Modules\Proyek\Requests\RevisiRencanaKerjaRequest;
use App\Modules\Proyek\Requests\SetujuiRencanaKerjaRequest;
use App\Modules\Proyek\Requests\SimpanRencanaKerjaRequest;
use App\Modules\Proyek\Services\RencanaKerjaService;
use Illuminate\Http\RedirectResponse;

class RencanaKerjaController extends Controller
{
    public function store(SimpanRencanaKerjaRequest $request, Proyek $proyek, RencanaKerjaService $service): RedirectResponse
    {
        $service->simpanDraf($request->user(), $proyek, $request->validated());

        return back()->with('success', 'Draf usulan tersimpan. Tinjau bobot dan bukti sebelum mengajukannya ke Klien.');
    }

    public function ajukan(AjukanRencanaKerjaRequest $request, Proyek $proyek, RencanaKerjaService $service): RedirectResponse
    {
        $service->ajukan($request->user(), $proyek, $request->validated('versi_draf'));

        return back()->with('success', 'Usulan milestone diajukan. Klien akan menyetujui atau meminta revisi.');
    }

    public function setujui(SetujuiRencanaKerjaRequest $request, Proyek $proyek, RencanaKerjaService $service): RedirectResponse
    {
        $service->setujui($request->user(), $proyek, $request->validated('versi_draf'));

        return to_route('proyek.show', $proyek)->with('success', 'Usulan disetujui dan milestone dibuat. Belum ada dana yang dilepas.');
    }

    public function revisi(RevisiRencanaKerjaRequest $request, Proyek $proyek, RencanaKerjaService $service): RedirectResponse
    {
        $service->mintaRevisi($request->user(), $proyek, $request->validated('alasan'));

        return back()->with('success', 'Permintaan revisi dikirim ke Freelancer.');
    }
}
