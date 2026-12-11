<?php

declare(strict_types=1);

namespace App\Modules\Analitik\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Analitik\Models\LaporanTersimpan;
use App\Modules\Analitik\Requests\AnalitikFilterRequest;
use App\Modules\Analitik\Requests\SimpanLaporanRequest;
use App\Modules\Analitik\Services\AnalitikService;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AnalitikController extends Controller
{
    public function __construct(
        private readonly AnalitikService $analitikService
    ) {}

    public function index(AnalitikFilterRequest $request): Response
    {
        [$dari, $sampai, $modeLowongan] = $this->periodeDanFilter($request->validated());

        return Inertia::render('admin/analitik/index', [
            'analitik' => $this->analitikService->ringkasan($dari, $sampai, $modeLowongan),
            'laporanTersimpan' => $this->analitikService->daftarLaporan($request->user()->id),
        ]);
    }

    public function bukaLaporan(LaporanTersimpan $laporanTersimpan): RedirectResponse
    {
        Gate::authorize('view', $laporanTersimpan);

        return redirect()->route('admin.analitik.index', [
            ...$laporanTersimpan->periode,
            ...$laporanTersimpan->filter,
        ]);
    }

    public function simpan(SimpanLaporanRequest $request): RedirectResponse
    {
        $this->analitikService->simpanLaporan($request->user(), $request->validated());

        return back()->with('success', 'Laporan analitik berhasil disimpan.');
    }

    public function perbarui(
        SimpanLaporanRequest $request,
        LaporanTersimpan $laporanTersimpan
    ): RedirectResponse {
        Gate::authorize('update', $laporanTersimpan);
        $this->analitikService->perbaruiLaporan(
            $request->user(),
            $laporanTersimpan,
            $request->validated()
        );

        return back()->with('success', 'Laporan analitik berhasil diperbarui.');
    }

    public function hapus(LaporanTersimpan $laporanTersimpan): RedirectResponse
    {
        Gate::authorize('delete', $laporanTersimpan);
        $this->analitikService->hapusLaporan(request()->user(), $laporanTersimpan);

        return back()->with('success', 'Laporan analitik berhasil dihapus.');
    }

    public function ekspor(AnalitikFilterRequest $request): StreamedResponse
    {
        [$dari, $sampai, $modeLowongan] = $this->periodeDanFilter($request->validated());
        $data = $this->analitikService->ringkasan($dari, $sampai, $modeLowongan);
        $filename = 'analitik-jobmate-'.$dari->toDateString().'-'.$sampai->toDateString().'.csv';

        return response()->streamDownload(function () use ($data): void {
            $output = fopen('php://output', 'wb');

            if ($output === false) {
                throw new \RuntimeException('Tidak dapat membuka stream CSV.');
            }

            fputcsv($output, ['Metrik', 'Status', 'Jumlah', 'Konversi (%)']);
            fputcsv($output, ['Pendaftar', '', $data['ringkasan']['pendaftar'], '']);

            foreach (['hasil_verifikasi', 'lowongan', 'lamaran', 'proyek'] as $metrik) {
                $statusCounts = $metrik === 'hasil_verifikasi'
                    ? $data['ringkasan'][$metrik]
                    : $data['ringkasan'][$metrik]['status'];

                foreach ($statusCounts as $status => $jumlah) {
                    fputcsv($output, [$metrik, $status, $jumlah, '']);
                }

                if ($metrik !== 'hasil_verifikasi') {
                    fputcsv($output, [$metrik, 'Total', $data['ringkasan'][$metrik]['total'], '']);
                }
            }

            foreach ($data['funnel'] as $tahap) {
                fputcsv($output, [
                    'Funnel lamaran',
                    $tahap['label'],
                    $tahap['jumlah'],
                    $tahap['konversi_dari_sebelumnya'] ?? '',
                ]);
            }

            fputcsv($output, [
                'Perputaran escrow',
                $data['escrow']['status'],
                $data['escrow']['jumlah'] ?? $data['escrow']['pesan'],
                '',
            ]);

            fclose($output);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /**
     * @param  array{dari?:string,sampai?:string,mode_lowongan?:string|null}  $filters
     * @return array{CarbonImmutable,CarbonImmutable,?string}
     */
    private function periodeDanFilter(array $filters): array
    {
        $hariIni = CarbonImmutable::today();
        $dari = CarbonImmutable::parse($filters['dari'] ?? $hariIni->startOfMonth()->toDateString());
        $sampai = CarbonImmutable::parse($filters['sampai'] ?? $hariIni->toDateString());

        return [$dari, $sampai, $filters['mode_lowongan'] ?? null];
    }
}
