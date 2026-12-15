<?php

declare(strict_types=1);

namespace App\Modules\Kendala\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Kendala\Enums\KategoriKendala;
use App\Modules\Kendala\Models\LaporanKendala;
use App\Modules\Kendala\Requests\BuatLaporanKendalaRequest;
use App\Modules\Kendala\Services\LaporanKendalaService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * PBI-M6-05 — Laporan kendala untuk Klien (lapor, lihat) dan Freelancer (lihat) (UC-31).
 */
class LaporanKendalaController extends Controller
{
    public function __construct(
        protected LaporanKendalaService $laporanKendalaService
    ) {}

    /**
     * Daftar laporan pengguna, beserta pilihan proyek yang dapat dilaporkan bagi Klien.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', LaporanKendala::class);

        /** @var User $user */
        $user = $request->user();
        $dapatMelapor = $user->can('create', LaporanKendala::class);

        $laporan = $this->laporanKendalaService
            ->daftarUntuk($user)
            ->through(fn (LaporanKendala $item) => [
                'id' => $item->id,
                'proyek_id' => $item->proyek_id,
                'mitra' => $this->namaMitra($user, $item),
                'kategori' => $item->kategori->value,
                'status' => $item->status->value,
                'keputusan' => $item->keputusan?->value,
                'dibuat' => $item->created_at?->toISOString(),
            ]);

        return Inertia::render('kendala/index', [
            'laporan' => $laporan,
            'peran' => $user->role->value,
            'izin' => ['buat' => $dapatMelapor],
            'proyekTersedia' => $dapatMelapor ? $this->laporanKendalaService->proyekDapatDilaporkan($user) : [],
            'opsiKategori' => KategoriKendala::nilai(),
        ]);
    }

    /**
     * Rincian laporan, status, dan tanggapan Admin.
     */
    public function show(Request $request, LaporanKendala $laporan): Response
    {
        Gate::authorize('view', $laporan);

        /** @var User $user */
        $user = $request->user();
        $laporan->load([
            'proyek:id,klien_profile_id,freelancer_profile_id,status',
            'proyek.klienProfile:id,user_id,nama_organisasi',
            'proyek.klienProfile.user:id,name',
            'proyek.freelancerProfile:id,user_id',
            'proyek.freelancerProfile.user:id,name',
        ]);

        return Inertia::render('kendala/show', [
            'laporan' => [
                'id' => $laporan->id,
                'proyek_id' => $laporan->proyek_id,
                'status_proyek' => $laporan->proyek?->status?->value,
                'mitra' => $this->namaMitra($user, $laporan),
                'kategori' => $laporan->kategori->value,
                'deskripsi' => $laporan->deskripsi,
                'status' => $laporan->status->value,
                'keputusan' => $laporan->keputusan?->value,
                'tanggapan_admin' => $laporan->tanggapan_admin,
                'bagi_dana' => $this->laporanKendalaService->serialisasiBagiDana($laporan),
                'dibuat' => $laporan->created_at?->toISOString(),
                'diperbarui' => $laporan->updated_at?->toISOString(),
            ],
            'peran' => $user->role->value,
        ]);
    }

    /**
     * Klien mengirim laporan kendala untuk proyek Berjalan miliknya.
     */
    public function store(BuatLaporanKendalaRequest $request): RedirectResponse
    {
        $laporan = $this->laporanKendalaService->buat(
            $request->user(),
            $request->integer('proyek_id'),
            KategoriKendala::from($request->string('kategori')->toString()),
            $request->string('deskripsi')->toString()
        );

        return to_route('kendala.show', $laporan)
            ->with('success', 'Laporan kendala terkirim dan masuk antrean peninjauan Admin.');
    }

    private function namaMitra(User $user, LaporanKendala $laporan): string
    {
        return $user->isKlien()
            ? ($laporan->proyek?->freelancerProfile?->user?->name ?? 'Freelancer')
            : ($laporan->proyek?->klienProfile?->nama_organisasi ?? $laporan->proyek?->klienProfile?->user?->name ?? 'Klien');
    }
}
