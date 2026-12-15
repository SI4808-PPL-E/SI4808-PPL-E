<?php

declare(strict_types=1);

namespace App\Modules\Pembayaran\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Pembayaran\Enums\StatusInvoice;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Pembayaran\Requests\ArsipkanTagihanRequest;
use App\Modules\Pembayaran\Requests\PulihkanTagihanRequest;
use App\Modules\Pembayaran\Services\TagihanEscrowService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * PBI-M6-03 — Pemantauan escrow oleh Admin, serta arsip dan pemulihan tagihan (revisi).
 */
class AdminEscrowController extends Controller
{
    public function __construct(
        protected TagihanEscrowService $tagihanEscrowService
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('pantau', Invoice::class);

        // Nilai filter di luar enum diabaikan (tampilkan semua), bukan error.
        $status = StatusInvoice::tryFrom((string) $request->query('status', ''));
        $arsip = $request->boolean('arsip');

        $tagihan = $this->tagihanEscrowService
            ->daftarAdmin($status, $arsip)
            ->through(fn (Invoice $invoice) => [
                'id' => $invoice->id,
                'proyek_id' => $invoice->proyek_id,
                'klien' => $invoice->proyek?->klienProfile?->nama_organisasi
                    ?? $invoice->proyek?->klienProfile?->user?->name ?? 'Klien',
                'freelancer' => $invoice->proyek?->freelancerProfile?->user?->name ?? 'Freelancer',
                'total' => $invoice->total,
                'status' => $invoice->status->value,
                'jatuh_tempo' => $invoice->jatuh_tempo?->toISOString(),
                'waktu_bayar' => $invoice->waktu_bayar?->toISOString(),
                'lewat_jatuh_tempo' => $invoice->status === StatusInvoice::BELUM_DIBAYAR && $invoice->lewatJatuhTempo(),
                'diarsipkan_pada' => $invoice->diarsipkan_pada?->toISOString(),
                'dapat_diarsipkan' => $invoice->status === StatusInvoice::DIBATALKAN && $invoice->diarsipkan_pada === null,
            ]);

        return Inertia::render('admin/escrow/index', [
            'tagihan' => $tagihan,
            'ringkasan' => $this->tagihanEscrowService->ringkasanEscrow(),
            'filter' => ['status' => $status?->value, 'arsip' => $arsip],
            'daftarStatus' => array_map(fn (StatusInvoice $s) => $s->value, StatusInvoice::cases()),
        ]);
    }

    public function arsip(ArsipkanTagihanRequest $request, Invoice $invoice): RedirectResponse
    {
        $hasil = $this->tagihanEscrowService->arsipkan($request->user(), $invoice, $request->validated('alasan'));

        return back()->with(
            'success',
            $hasil['sudahDiproses']
                ? 'Tagihan ini sudah diarsipkan sebelumnya.'
                : "Tagihan INV-{$invoice->id} diarsipkan."
        );
    }

    public function pulihkan(PulihkanTagihanRequest $request, Invoice $invoice): RedirectResponse
    {
        $hasil = $this->tagihanEscrowService->pulihkan($request->user(), $invoice);

        return back()->with(
            'success',
            $hasil['sudahDiproses']
                ? 'Tagihan ini tidak sedang diarsipkan.'
                : "Tagihan INV-{$invoice->id} dipulihkan dari arsip."
        );
    }
}
