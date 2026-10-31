<?php

declare(strict_types=1);

namespace App\Modules\Ulasan\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Ulasan\Models\Ulasan;
use App\Modules\Ulasan\Requests\StoreUlasanRequest;
use App\Modules\Ulasan\Requests\UpdateUlasanRequest;
use App\Modules\Ulasan\Services\UlasanService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UlasanController extends Controller
{
    public function __construct(
        protected UlasanService $ulasanService
    ) {}

    /**
     * Halaman ulasan pengguna: proyek Selesai yang bisa diulas dan ulasan yang diterima.
     */
    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $batasHari = $this->ulasanService->batasHariSunting();

        $proyek = $this->ulasanService->proyekSelesaiUntuk($user)->map(function (Proyek $p) use ($user, $batasHari) {
            /** @var Ulasan|null $ulasan */
            $ulasan = $p->getRelation('ulasanSaya');

            return [
                'id' => $p->id,
                'mitra' => $user->isKlien()
                    ? ($p->freelancerProfile?->user?->name ?? 'Freelancer')
                    : ($p->klienProfile?->nama_organisasi ?? $p->klienProfile?->user?->name ?? 'Klien'),
                'tgl_selesai' => $p->tgl_selesai?->toDateString(),
                'ulasan' => $ulasan ? [
                    'id' => $ulasan->id,
                    'rating' => $ulasan->rating,
                    'komentar' => $ulasan->komentar,
                    'dikirim' => $ulasan->created_at?->toDateString(),
                    'dimoderasi' => $ulasan->trashed(),
                    'bisa_disunting' => ! $ulasan->trashed() && $ulasan->bisaDisunting($batasHari),
                ] : null,
            ];
        });

        $diterima = $this->ulasanService->diterimaOleh($user)->map(fn (Ulasan $u) => [
            'id' => $u->id,
            'pemberi' => $u->pemberi?->name ?? 'Pengguna',
            'rating' => $u->rating,
            'komentar' => $u->komentar,
            'dikirim' => $u->created_at?->toDateString(),
        ]);

        return Inertia::render('ulasan/index', [
            'proyek' => $proyek->values(),
            'diterima' => $diterima->values(),
            'ringkasan' => $this->ulasanService->rataRata($user->id),
            'batasHariSunting' => $batasHari,
        ]);
    }

    public function store(StoreUlasanRequest $request, Proyek $proyek): RedirectResponse
    {
        $this->ulasanService->buat($request->user(), $proyek, $request->validated());

        return back()->with('success', 'Ulasan berhasil dikirim.');
    }

    public function update(UpdateUlasanRequest $request, Ulasan $ulasan): RedirectResponse
    {
        $this->ulasanService->ubah($request->user(), $ulasan, $request->validated());

        return back()->with('success', 'Ulasan berhasil diperbarui.');
    }
}
