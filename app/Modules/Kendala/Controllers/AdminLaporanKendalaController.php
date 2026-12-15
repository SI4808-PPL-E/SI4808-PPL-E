<?php

declare(strict_types=1);

namespace App\Modules\Kendala\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Kendala\Enums\KeputusanKendala;
use App\Modules\Kendala\Enums\StatusLaporanKendala;
use App\Modules\Kendala\Models\LaporanKendala;
use App\Modules\Kendala\Requests\ProsesLaporanKendalaRequest;
use App\Modules\Kendala\Requests\PutuskanLaporanKendalaRequest;
use App\Modules\Kendala\Services\LaporanKendalaService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * PBI-M6-05 — Antrean dan penanganan laporan kendala oleh Admin (UC-32).
 */
class AdminLaporanKendalaController extends Controller
{
    public function __construct(
        protected LaporanKendalaService $laporanKendalaService
    ) {}

    /**
     * Antrean kasus: Dilaporkan paling atas, dengan filter status opsional.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('kelola', LaporanKendala::class);

        // Nilai filter di luar enum diabaikan (tampilkan semua), bukan error.
        $status = StatusLaporanKendala::tryFrom((string) $request->query('status', ''));

        $laporan = $this->laporanKendalaService
            ->daftarAdmin($status)
            ->through(fn (LaporanKendala $item) => [
                'id' => $item->id,
                'proyek_id' => $item->proyek_id,
                'pelapor' => $item->pelapor?->name ?? 'Klien',
                'freelancer' => $item->proyek?->freelancerProfile?->user?->name ?? 'Freelancer',
                'kategori' => $item->kategori->value,
                'status' => $item->status->value,
                'keputusan' => $item->keputusan?->value,
                'dibuat' => $item->created_at?->toISOString(),
            ]);

        return Inertia::render('admin/kendala/index', [
            'laporan' => $laporan,
            'ringkasan' => $this->laporanKendalaService->ringkasanStatus(),
            'filter' => ['status' => $status?->value],
            'daftarStatus' => StatusLaporanKendala::nilai(),
        ]);
    }

    /**
     * Rincian kasus: laporan, bukti kerja dan diskusi proyek (read-only), serta timeline transaksi.
     * Laporan Selesai tetap dapat dibaca untuk audit; keputusannya tidak dapat diubah.
     */
    public function show(LaporanKendala $laporan): Response
    {
        Gate::authorize('kelola', LaporanKendala::class);

        $laporan->load('pelapor:id,name');

        return Inertia::render('admin/kendala/show', [
            'laporan' => [
                'id' => $laporan->id,
                'pelapor' => $laporan->pelapor?->name ?? 'Klien',
                'kategori' => $laporan->kategori->value,
                'deskripsi' => $laporan->deskripsi,
                'status' => $laporan->status->value,
                'keputusan' => $laporan->keputusan?->value,
                'tanggapan_admin' => $laporan->tanggapan_admin,
                'bagi_dana' => $this->laporanKendalaService->serialisasiBagiDana($laporan),
                'dibuat' => $laporan->created_at?->toISOString(),
                'diperbarui' => $laporan->updated_at?->toISOString(),
            ],
            'tinjauan' => $this->laporanKendalaService->rincianTinjauan($laporan),
            'pratinjauBagiDana' => $this->laporanKendalaService->pratinjauBagiDana($laporan),
            'timeline' => $this->laporanKendalaService->timeline($laporan),
            'izin' => [
                'proses' => $laporan->status === StatusLaporanKendala::DILAPORKAN,
                'putuskan' => $laporan->status === StatusLaporanKendala::DIPROSES,
            ],
            'opsiKeputusan' => KeputusanKendala::nilai(),
            'minTanggapan' => LaporanKendalaService::MIN_PANJANG_TANGGAPAN,
        ]);
    }

    /**
     * Unduh berkas bukti kerja kasus dari disk privat (kontrak UC-32).
     * Bukti di luar proyek laporan atau berkas yang tidak ada menghasilkan 404.
     */
    public function unduhBukti(LaporanKendala $laporan, string $bukti): StreamedResponse
    {
        Gate::authorize('kelola', LaporanKendala::class);

        $submission = $this->laporanKendalaService->buktiKasus($laporan, (int) $bukti);
        $disk = Storage::disk('local');
        $path = $submission?->file_path;

        abort_unless($submission !== null && $path !== null && $disk->exists($path), 404);

        return $disk->download($path, $this->laporanKendalaService->namaUnduhanBukti($submission), [
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    /**
     * Admin mulai meninjau laporan (Dilaporkan -> Diproses).
     */
    public function proses(ProsesLaporanKendalaRequest $request, LaporanKendala $laporan): RedirectResponse
    {
        /** @var User $admin */
        $admin = $request->user();
        $hasil = $this->laporanKendalaService->proses($admin, $laporan);

        return to_route('admin.kendala.show', $laporan)->with(
            'success',
            $hasil['sudahDiproses']
                ? 'Laporan ini sudah dalam proses peninjauan.'
                : 'Laporan ditandai Diproses. Silakan tinjau lalu beri keputusan.'
        );
    }

    /**
     * Admin memutuskan laporan: Kembalikan Dana, Lanjutkan Proyek, atau Bagi Dana, dengan tanggapan wajib.
     */
    public function putuskan(PutuskanLaporanKendalaRequest $request, LaporanKendala $laporan): RedirectResponse
    {
        /** @var User $admin */
        $admin = $request->user();
        $keputusan = KeputusanKendala::from($request->string('keputusan')->toString());

        $this->laporanKendalaService->putuskan(
            $admin,
            $laporan,
            $keputusan,
            $request->string('tanggapan_admin')->toString()
        );

        return to_route('admin.kendala.show', $laporan)->with(
            'success',
            match ($keputusan) {
                KeputusanKendala::KEMBALIKAN_DANA => 'Keputusan tersimpan. Proyek dihentikan dan dana escrow dikembalikan ke Klien (simulasi).',
                KeputusanKendala::LANJUTKAN_PROYEK => 'Keputusan tersimpan. Proyek dilanjutkan dan dana tetap ditahan di escrow.',
                KeputusanKendala::BAGI_DANA => 'Keputusan tersimpan. Proyek dihentikan; porsi Freelancer (dipotong biaya layanan Freelancer) masuk dompet, biaya layanan Klien atas bagian yang sudah selesai ditahan platform, dan sisa harga beserta biaya Klien atas bagian yang belum dikerjakan dikembalikan ke Klien (simulasi).',
            }
        );
    }
}
