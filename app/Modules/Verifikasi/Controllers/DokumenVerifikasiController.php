<?php

declare(strict_types=1);

namespace App\Modules\Verifikasi\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Verifikasi\Models\DokumenVerifikasi;
use App\Modules\Verifikasi\Requests\IndexDokumenRequest;
use App\Modules\Verifikasi\Services\DokumenVerifikasiService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DokumenVerifikasiController extends Controller
{
    public function __construct(
        private readonly DokumenVerifikasiService $service
    ) {}

    public function index(IndexDokumenRequest $request): Response|RedirectResponse
    {
        $kategori = $request->validated('kategori') ?? null;
        $dokumen = $this->service->daftar($kategori);

        if ($dokumen->currentPage() > $dokumen->lastPage()) {
            return redirect()->route('admin.dokumen.index', array_filter([
                'kategori' => $kategori,
                'page' => $dokumen->lastPage(),
            ], static fn (mixed $value): bool => $value !== null));
        }

        return Inertia::render('admin/dokumen/index', [
            'dokumen' => $dokumen,
            'ringkasan' => $this->service->ringkasan(),
            'filter' => ['kategori' => $kategori],
        ]);
    }

    public function unduh(DokumenVerifikasi $dokumenVerifikasi): StreamedResponse
    {
        $disk = Storage::disk('local');

        abort_unless(
            $disk->exists($dokumenVerifikasi->file_path),
            404,
            'Berkas tidak ditemukan pada penyimpanan privat.'
        );

        return $disk->download($dokumenVerifikasi->file_path, basename($dokumenVerifikasi->file_path), [
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    public function hapus(DokumenVerifikasi $dokumenVerifikasi): RedirectResponse
    {
        $this->service->hapus(request()->user(), $dokumenVerifikasi);

        return back()->with('success', 'Dokumen dan berkas fisiknya berhasil dihapus.');
    }
}
