<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Requests\SimpanRencanaKerjaRequest;
use App\Modules\Proyek\Requests\TerapkanRencanaKerjaRequest;
use App\Modules\Proyek\Services\RencanaKerjaService;
use Illuminate\Http\RedirectResponse;

class RencanaKerjaController extends Controller
{
    public function store(SimpanRencanaKerjaRequest $request, Proyek $proyek, RencanaKerjaService $service): RedirectResponse
    {
        $service->simpanDraf($request->user(), $proyek, $request->validated());

        return back()->with('success', 'Draf rencana tersimpan. Tinjau bobot dan bukti sebelum menerapkannya.');
    }

    public function terapkan(TerapkanRencanaKerjaRequest $request, Proyek $proyek, RencanaKerjaService $service): RedirectResponse
    {
        $service->terapkan($request->user(), $proyek, $request->validated('versi_draf'));

        return to_route('proyek.show', $proyek)->with('success', 'Rencana diterapkan sebagai milestone. Belum ada dana yang dilepas.');
    }
}
