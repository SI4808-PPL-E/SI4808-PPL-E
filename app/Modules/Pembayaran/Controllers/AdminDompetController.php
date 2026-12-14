<?php

declare(strict_types=1);

namespace App\Modules\Pembayaran\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Pembayaran\Models\Dompet;
use App\Modules\Pembayaran\Services\DompetService;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * PBI-M6-04 — Pemantauan dompet dan pelepasan dana oleh Admin (read-only).
 */
class AdminDompetController extends Controller
{
    public function __construct(
        protected DompetService $dompetService
    ) {}

    /**
     * Ringkasan dana (saldo beredar, dilepas, ditarik) dan daftar seluruh dompet.
     */
    public function index(): Response
    {
        Gate::authorize('pantau', Dompet::class);

        $dompet = $this->dompetService
            ->daftarAdmin()
            ->through(fn (Dompet $dompet): array => [
                'id' => $dompet->id,
                ...$this->identitasFreelancer($dompet),
                'saldo' => $dompet->saldo,
                'jumlah_mutasi' => (int) $dompet->mutasi_count,
                'diperbarui' => $dompet->updated_at?->toISOString(),
            ]);

        return Inertia::render('admin/dompet/index', [
            'ringkasan' => $this->dompetService->ringkasanAdmin(),
            'dompet' => $dompet,
        ]);
    }

    /**
     * Rincian satu dompet beserta riwayat mutasinya.
     */
    public function show(Dompet $dompet): Response
    {
        Gate::authorize('pantau', Dompet::class);

        $dompet->load(['freelancerProfile:id,user_id', 'freelancerProfile.user:id,name,email']);

        return Inertia::render('admin/dompet/show', [
            'dompet' => [
                'id' => $dompet->id,
                ...$this->identitasFreelancer($dompet),
            ],
            'ringkasan' => $this->dompetService->ringkasan($dompet),
            'mutasi' => $this->dompetService->riwayatMutasi($dompet, 15),
        ]);
    }

    /**
     * @return array{freelancer: string, email: ?string}
     */
    private function identitasFreelancer(Dompet $dompet): array
    {
        return [
            'freelancer' => $dompet->freelancerProfile?->user?->name ?? 'Freelancer',
            'email' => $dompet->freelancerProfile?->user?->email,
        ];
    }
}
