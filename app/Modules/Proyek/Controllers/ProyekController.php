<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Services\ProyekWorkspaceService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ProyekController extends Controller
{
    public function __construct(
        private readonly ProyekWorkspaceService $workspaceService
    ) {}

    /**
     * Tampilkan daftar proyek milik pengguna yang login.
     */
    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        return Inertia::render('proyek/index', [
            'proyekList' => $this->workspaceService->daftarUntukPengguna($user),
        ]);
    }

    /**
     * Tampilkan detail workspace proyek (PBI-M5-01).
     */
    public function show(Request $request, Proyek $proyek): Response
    {
        Gate::authorize('view', $proyek);

        /** @var User $user */
        $user = $request->user();

        return Inertia::render(
            'proyek/show',
            $this->workspaceService->dataWorkspace($proyek, $user)
        );
    }
}
