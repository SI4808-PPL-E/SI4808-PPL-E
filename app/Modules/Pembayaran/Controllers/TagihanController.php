<?php

declare(strict_types=1);

namespace App\Modules\Pembayaran\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Kendala\Services\LaporanKendalaService;
use App\Modules\Pembayaran\Enums\StatusInvoice;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Pembayaran\Requests\ArsipkanTagihanRequest;
use App\Modules\Pembayaran\Requests\BatalkanTagihanRequest;
use App\Modules\Pembayaran\Requests\SetorTagihanRequest;
use App\Modules\Pembayaran\Services\TagihanEscrowService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * PBI-M6-03 — Tagihan escrow untuk Klien (lihat, setor, batal, arsip) dan Freelancer (lihat).
 */
class TagihanController extends Controller
{
    public function __construct(
        protected TagihanEscrowService $tagihanEscrowService,
        protected LaporanKendalaService $laporanKendalaService
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Invoice::class);

        /** @var User $user */
        $user = $request->user();
        // Nilai filter di luar enum diabaikan (tampilkan semua), bukan error.
        $status = StatusInvoice::tryFrom((string) $request->query('status', ''));

        $tagihan = $this->tagihanEscrowService
            ->daftarUntuk($user, status: $status)
            ->through(fn (Invoice $invoice) => [
                'id' => $invoice->id,
                'proyek_id' => $invoice->proyek_id,
                'mitra' => $this->namaMitra($user, $invoice),
                'total' => $invoice->total,
                'status' => $invoice->status->value,
                'jatuh_tempo' => $invoice->jatuh_tempo?->toISOString(),
                'lewat_jatuh_tempo' => $this->menungguSetoranLewat($invoice),
                // Daftar Klien sudah tanpa tagihan diarsipkan; kepemilikan dijamin daftarUntuk().
                'dapat_disetor' => $user->isKlien() && $this->menungguSetoran($invoice),
                'dapat_diarsipkan' => $user->isKlien() && $this->tagihanEscrowService->dapatDiarsipkan($invoice),
            ]);

        return Inertia::render('tagihan/index', [
            'tagihan' => $tagihan,
            'peran' => $user->role->value,
            'filter' => ['status' => $status?->value],
            'daftarStatus' => array_map(fn (StatusInvoice $s) => $s->value, StatusInvoice::cases()),
        ]);
    }

    public function show(Request $request, Invoice $invoice): Response
    {
        Gate::authorize('view', $invoice);

        /** @var User $user */
        $user = $request->user();
        $invoice->load([
            'proyek:id,klien_profile_id,freelancer_profile_id,status',
            'proyek.klienProfile:id,user_id,nama_organisasi',
            'proyek.klienProfile.user:id,name',
            'proyek.freelancerProfile:id,user_id',
            'proyek.freelancerProfile.user:id,name',
        ]);

        $dapatDisetor = $this->menungguSetoran($invoice) && $user->can('setor', $invoice);

        return Inertia::render('tagihan/show', [
            'tagihan' => [
                'id' => $invoice->id,
                'proyek_id' => $invoice->proyek_id,
                'status_proyek' => $invoice->proyek?->status?->value,
                'klien' => $invoice->proyek?->klienProfile?->nama_organisasi
                    ?? $invoice->proyek?->klienProfile?->user?->name ?? 'Klien',
                'freelancer' => $invoice->proyek?->freelancerProfile?->user?->name ?? 'Freelancer',
                'nominal_proyek' => $invoice->nominal_proyek,
                'persen_biaya_klien' => $invoice->persen_biaya_klien,
                'biaya_klien' => $invoice->biaya_klien,
                'persen_biaya_freelancer' => $invoice->persen_biaya_freelancer,
                'biaya_freelancer' => $invoice->biaya_freelancer,
                'total' => $invoice->total,
                'status' => $invoice->status->value,
                'waktu_terbit' => $invoice->created_at?->toISOString(),
                'jatuh_tempo' => $invoice->jatuh_tempo?->toISOString(),
                'waktu_bayar' => $invoice->waktu_bayar?->toISOString(),
                'waktu_lepas' => $invoice->waktu_lepas?->toISOString(),
                'waktu_kembali' => $invoice->waktu_kembali?->toISOString(),
                'waktu_batal' => $invoice->waktu_batal?->toISOString(),
                'diarsipkan_pada' => $invoice->diarsipkan_pada?->toISOString(),
                'lewat_jatuh_tempo' => $this->menungguSetoranLewat($invoice),
                'kendala_aktif' => $invoice->status === StatusInvoice::DANA_DITAHAN
                    && $this->tagihanEscrowService->adaKendalaAktif($invoice),
                // Revisi KE-28: rincian pembagian dana dari keputusan kendala Bagi Dana.
                'bagi_dana' => $invoice->status === StatusInvoice::DIBAGI
                    ? $this->laporanKendalaService->bagiDanaUntukProyek($invoice->proyek_id)
                    : null,
            ],
            'izin' => [
                'setor' => $dapatDisetor,
                'batal' => $invoice->status === StatusInvoice::BELUM_DIBAYAR
                    && ! $this->menungguSetoranLewat($invoice)
                    && $user->can('batalkan', $invoice),
                'arsip' => $user->can('arsipkan', $invoice) && $this->tagihanEscrowService->dapatDiarsipkan($invoice),
            ],
            'buka_simulasi' => $dapatDisetor && $request->query('aksi') === 'simulasi',
        ]);
    }

    public function setor(SetorTagihanRequest $request, Invoice $invoice): RedirectResponse
    {
        $hasil = $this->tagihanEscrowService->setor($request->user(), $invoice);

        return to_route('tagihan.show', $invoice)->with(
            'success',
            $hasil['sudahDiproses']
                ? 'Tagihan ini sudah disetor sebelumnya. Tidak ada dana yang diproses ulang.'
                : 'Setoran dana (simulasi) berhasil. Dana ditahan di escrow dan proyek kini Berjalan.'
        );
    }

    public function batal(BatalkanTagihanRequest $request, Invoice $invoice): RedirectResponse
    {
        $this->tagihanEscrowService->batalkanOlehKlien($request->user(), $invoice);

        return to_route('tagihan.show', $invoice)->with('success', 'Tagihan dibatalkan. Proyek ikut dibatalkan.');
    }

    public function arsip(ArsipkanTagihanRequest $request, Invoice $invoice): RedirectResponse
    {
        $hasil = $this->tagihanEscrowService->arsipkan($request->user(), $invoice, $request->validated('alasan'));

        return to_route('tagihan.index')->with(
            'success',
            $hasil['sudahDiproses']
                ? 'Tagihan ini sudah diarsipkan sebelumnya.'
                : "Tagihan INV-{$invoice->id} diarsipkan dan disembunyikan dari daftar Anda."
        );
    }

    private function namaMitra(User $user, Invoice $invoice): string
    {
        return $user->isKlien()
            ? ($invoice->proyek?->freelancerProfile?->user?->name ?? 'Freelancer')
            : ($invoice->proyek?->klienProfile?->nama_organisasi ?? $invoice->proyek?->klienProfile?->user?->name ?? 'Klien');
    }

    /**
     * Tagihan masih Belum Dibayar tetapi sudah lewat batas (scheduler belum memprosesnya).
     */
    private function menungguSetoranLewat(Invoice $invoice): bool
    {
        return $invoice->status === StatusInvoice::BELUM_DIBAYAR && $invoice->lewatJatuhTempo();
    }

    private function menungguSetoran(Invoice $invoice): bool
    {
        return $invoice->status === StatusInvoice::BELUM_DIBAYAR && ! $invoice->lewatJatuhTempo();
    }
}
