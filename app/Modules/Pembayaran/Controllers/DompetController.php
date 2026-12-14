<?php

declare(strict_types=1);

namespace App\Modules\Pembayaran\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Pembayaran\Models\Dompet;
use App\Modules\Pembayaran\Requests\TarikSaldoRequest;
use App\Modules\Pembayaran\Services\DompetService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * PBI-M6-04 — Dompet virtual Freelancer: saldo, riwayat mutasi, dan tarik saldo (UC-30).
 */
class DompetController extends Controller
{
    public function __construct(
        protected DompetService $dompetService
    ) {}

    /**
     * Halaman dompet milik Freelancer yang login. Dompet dibuat lazy (saldo 0) bila belum ada.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('kelola', Dompet::class);

        /** @var User $user */
        $user = $request->user();
        $dompet = $this->dompetService->dompetUntuk($user->freelancerProfile->id);

        return Inertia::render('dompet/index', [
            'ringkasan' => $this->dompetService->ringkasan($dompet),
            'mutasi' => $this->dompetService->riwayatMutasi($dompet),
        ]);
    }

    /**
     * Tarik saldo (simulasi). Penolakan saldo kurang dikembalikan sebagai error validasi.
     */
    public function tarik(TarikSaldoRequest $request): RedirectResponse
    {
        $this->dompetService->tarikSaldo(
            $request->user(),
            (string) $request->validated('nominal'),
            (string) $request->validated('rekening_tujuan')
        );

        return to_route('dompet.index')->with('success', 'Penarikan saldo (simulasi) berhasil dicatat.');
    }
}
