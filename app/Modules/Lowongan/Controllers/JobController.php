<?php

declare(strict_types=1);

namespace App\Modules\Lowongan\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Lowongan\Models\Lowongan;
use App\Modules\Lowongan\Requests\StoreLowonganRequest;
use App\Modules\Lowongan\Services\LowonganService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class JobController extends Controller
{
    public function __construct(
        protected LowonganService $lowonganService
    ) {}

    /**
     * Menampilkan daftar penelusuran lowongan aktif dengan filter & pagination (UC-13).
     */
    public function index(Request $request): Response
    {
        /** @var User|null $user */
        $user = $request->user();
        $freelancer = $user?->freelancerProfile;

        $kategori = $this->lowonganService->getKategoriAktif();
        $lowonganList = $this->lowonganService->getLowonganAktif(
            $request->all(),
            10,
            $freelancer?->id
        );

        $filters = [
            'q' => (string) ($request->input('q') ?? ''),
            'mode' => (string) ($request->input('mode') ?? ''),
            'kategori_id' => $request->filled('kategori_id') ? (string) $request->input('kategori_id') : '',
            'min_anggaran' => $request->filled('min_anggaran') ? (string) $request->input('min_anggaran') : '',
            'max_anggaran' => $request->filled('max_anggaran') ? (string) $request->input('max_anggaran') : '',
            'sort' => (string) ($request->input('sort') ?? 'terbaru'),
        ];

        return Inertia::render('lowongan/index', [
            'lowonganList' => $lowonganList ?: [
                'data' => [],
                'current_page' => 1,
                'last_page' => 1,
                'per_page' => 10,
                'total' => 0,
                'links' => [],
            ],
            'kategori' => $kategori ? $kategori->values() : [],
            'filters' => $filters,
        ]);
    }

    /**
     * Menampilkan form pembuatan lowongan baru (UC-11).
     */
    public function create(): Response
    {
        $kategori = $this->lowonganService->getKategoriAktif();

        return Inertia::render('lowongan/create', [
            'kategori' => $kategori,
        ]);
    }

    /**
     * Menyimpan lowongan baru sebagai draf atau langsung terbit (UC-11).
     */
    public function store(StoreLowonganRequest $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $klien = $user->klienProfile;

        if (! $klien) {
            abort(403, 'Profil Klien tidak ditemukan untuk akun ini.');
        }

        $lowongan = $this->lowonganService->buatLowongan($klien, $request->validated());

        $pesan = $lowongan->isAktif()
            ? 'Lowongan berhasil diterbitkan dan sekarang dapat dilamar oleh talenta terverifikasi.'
            : 'Draf lowongan berhasil disimpan. Anda dapat melengkapinya kembali nanti.';

        return redirect()->route('lowongan.create')->with('success', $pesan);
    }

    /**
     * Menampilkan rincian detail sebuah lowongan kerja (UC-13).
     */
    public function show(Request $request, Lowongan $lowongan): Response|RedirectResponse
    {
        if (! $lowongan->isAktif()) {
            abort(404, 'Lowongan kerja tidak ditemukan atau sudah tidak aktif.');
        }

        $lowongan->load(['klienProfile.user', 'kategori']);

        /** @var User|null $user */
        $user = $request->user();
        $freelancer = $user?->freelancerProfile;

        $isBookmarked = false;
        if ($freelancer) {
            $isBookmarked = $lowongan->bookmark()
                ->where('freelancer_profile_id', $freelancer->id)
                ->exists();
        }

        return Inertia::render('lowongan/index', [
            'selectedLowongan' => array_merge($lowongan->toArray(), [
                'is_bookmarked' => $isBookmarked,
            ]),
        ]);
    }
}
