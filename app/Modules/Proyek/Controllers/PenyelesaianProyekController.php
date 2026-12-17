<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Requests\KonfirmasiSelesaiProyekRequest;
use App\Modules\Proyek\Services\PenyelesaianProyekService;
use Illuminate\Http\RedirectResponse;

class PenyelesaianProyekController extends Controller
{
    public function store(KonfirmasiSelesaiProyekRequest $request, Proyek $proyek, PenyelesaianProyekService $service): RedirectResponse
    {
        $service->konfirmasiSelesai($request->user(), $proyek);

        return to_route('proyek.show', $proyek)->with('success', 'Proyek selesai. Dana escrow telah dilepas ke dompet Freelancer (simulasi).');
    }
}
