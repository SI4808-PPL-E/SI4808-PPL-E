<?php

declare(strict_types=1);

namespace App\Modules\Verifikasi\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Enums\StatusAkun;
use App\Modules\Verifikasi\Requests\IndexPenggunaRequest;
use App\Modules\Verifikasi\Requests\UbahStatusAkunRequest;
use App\Modules\Verifikasi\Services\KelolaAkunService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class KelolaAkunController extends Controller
{
    public function __construct(
        private readonly KelolaAkunService $service
    ) {}

    public function index(IndexPenggunaRequest $request): Response
    {
        $filter = $request->validated();

        return Inertia::render('admin/pengguna/index', [
            'pengguna' => $this->service->daftar($filter),
            'filter' => [
                'cari' => $filter['cari'] ?? null,
                'peran' => $filter['peran'] ?? null,
                'status' => $filter['status'] ?? null,
            ],
            'daftarPeran' => array_map(fn (Role $role): string => $role->value, Role::cases()),
            'daftarStatus' => array_map(fn (StatusAkun $status): string => $status->value, StatusAkun::cases()),
        ]);
    }

    public function ubahStatus(UbahStatusAkunRequest $request, User $user): RedirectResponse
    {
        $this->service->ubahStatus(
            $request->user(),
            $user,
            StatusAkun::from($request->validated('status')),
            $request->validated('alasan')
        );

        return back()->with('success', 'Status akun diperbarui.');
    }
}
