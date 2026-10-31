<?php

declare(strict_types=1);

namespace App\Modules\Pengumuman\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Pengumuman\Enums\StatusPengumuman;
use App\Modules\Pengumuman\Enums\TargetPengumuman;
use App\Modules\Pengumuman\Requests\StorePengumumanRequest;
use App\Modules\Pengumuman\Requests\UpdatePengumumanRequest;
use App\Modules\Pengumuman\Services\PengumumanService;
use App\Modules\Shared\Models\Pengumuman;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PengumumanController extends Controller
{
    public function __construct(
        protected PengumumanService $pengumumanService
    ) {}

    public function index(): Response
    {
        Gate::authorize('viewAny', Pengumuman::class);

        $pengumuman = $this->pengumumanService
            ->daftar()
            ->through(fn (Pengumuman $p) => $this->format($p));

        return Inertia::render('admin/pengumuman/index', [
            'pengumuman' => $pengumuman,
            'opsiTarget' => TargetPengumuman::values(),
        ]);
    }

    public function store(StorePengumumanRequest $request): RedirectResponse
    {
        $this->pengumumanService->buat(
            admin: $request->user(),
            data: $request->validated(),
            banner: $request->file('banner')
        );

        return back()->with('success', 'Pengumuman berhasil dibuat.');
    }

    public function update(UpdatePengumumanRequest $request, Pengumuman $pengumuman): RedirectResponse
    {
        $this->pengumumanService->ubah(
            admin: $request->user(),
            pengumuman: $pengumuman,
            data: $request->validated(),
            banner: $request->file('banner'),
            hapusBanner: $request->boolean('hapus_banner')
        );

        return back()->with('success', 'Pengumuman berhasil diperbarui.');
    }

    public function ubahStatus(Request $request, Pengumuman $pengumuman): RedirectResponse
    {
        Gate::authorize('update', $pengumuman);

        $pengumuman = $this->pengumumanService->ubahStatus($request->user(), $pengumuman);

        $pesan = $pengumuman->status === StatusPengumuman::NONAKTIF->value
            ? 'Pengumuman dinonaktifkan.'
            : 'Pengumuman diaktifkan kembali.';

        return back()->with('success', $pesan);
    }

    public function destroy(Request $request, Pengumuman $pengumuman): RedirectResponse
    {
        Gate::authorize('delete', $pengumuman);

        $this->pengumumanService->hapus($request->user(), $pengumuman);

        return back()->with('success', 'Pengumuman berhasil dihapus.');
    }

    public function banner(Pengumuman $pengumuman): StreamedResponse
    {
        Gate::authorize('viewBanner', $pengumuman);

        return $this->pengumumanService->bannerResponse($pengumuman);
    }

    private function format(Pengumuman $p): array
    {
        $hariIni = Carbon::today();

        return [
            'id' => $p->id,
            'judul' => $p->judul,
            'isi' => $p->isi,
            'target' => $p->target,
            'tanggal_mulai' => $p->tanggal_mulai?->toDateString(),
            'tanggal_selesai' => $p->tanggal_selesai?->toDateString(),
            'status' => $p->status,
            'banner_url' => $p->banner_path ? route('pengumuman.banner', $p) : null,
            'sedang_tayang' => $p->status === StatusPengumuman::AKTIF->value
                && $p->tanggal_mulai?->lte($hariIni)
                && $p->tanggal_selesai?->gte($hariIni),
        ];
    }
}
