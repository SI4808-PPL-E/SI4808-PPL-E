<?php

declare(strict_types=1);

namespace App\Modules\Lowongan\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Lowongan\Models\Lowongan;
use App\Modules\Lowongan\Requests\StoreLowonganRequest;
use App\Modules\Lowongan\Requests\UpdateLowonganRequest;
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
     * Menampilkan daftar manajemen lowongan milik Klien yang sedang login (UC-12).
     */
    public function manage(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $klien = $user->klienProfile;

        if (! $klien) {
            abort(403, 'Profil Klien tidak ditemukan untuk akun ini.');
        }

        $lowonganData = $this->lowonganService->getLowonganKlien(
            $klien,
            $request->all(),
            10
        );

        $filters = [
            'status' => (string) ($request->input('status') ?? ''),
            'mode' => (string) ($request->input('mode') ?? ''),
            'q' => (string) ($request->input('q') ?? ''),
            'sort' => (string) ($request->input('sort') ?? 'terbaru'),
        ];

        return Inertia::render('lowongan/kelola', [
            'lowonganList' => $lowonganData,
            'filters' => $filters,
        ]);
    }

    /**
     * Menampilkan form edit lowongan kerja (UC-12 / UC-36).
     */
    public function edit(Request $request, Lowongan $lowongan): Response
    {
        /** @var User $user */
        $user = $request->user();
        $klien = $user->klienProfile;

        if (! $klien || $lowongan->klien_profile_id !== $klien->id) {
            abort(403, 'Akses ditolak: Anda tidak memiliki wewenang atas lowongan ini.');
        }

        $kategori = $this->lowonganService->getKategoriAktif();

        return Inertia::render('lowongan/edit', [
            'lowongan' => [
                'id' => $lowongan->id,
                'judul' => $lowongan->judul,
                'deskripsi' => $lowongan->deskripsi,
                'mode' => $lowongan->mode->value,
                'kategori_id' => $lowongan->kategori_id,
                'status' => $lowongan->status->value,
                'anggaran_min' => (float) $lowongan->anggaran_min,
                'anggaran_maks' => (float) $lowongan->anggaran_maks,
                'tenggat' => $lowongan->tenggat?->format('Y-m-d') ?? '',
                'has_pelamar' => $lowongan->hasPelamar(),
                'pelamar_count' => $lowongan->lamaran()->count(),
                'is_menjadi_proyek' => $lowongan->isMenjadiProyek(),
            ],
            'kategori' => $kategori,
        ]);
    }

    /**
     * Memperbarui detail lowongan kerja (UC-12).
     */
    public function update(UpdateLowonganRequest $request, Lowongan $lowongan): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $klien = $user->klienProfile;

        if (! $klien || $lowongan->klien_profile_id !== $klien->id) {
            abort(403, 'Akses ditolak: Anda tidak memiliki wewenang atas lowongan ini.');
        }

        $updated = $this->lowonganService->updateLowongan($klien, $lowongan, $request->validated());

        $pesan = $updated->isAktif()
            ? 'Lowongan berhasil diperbarui dan dipublikasikan.'
            : 'Perubahan draf lowongan berhasil disimpan.';

        return redirect()->route('lowongan.manage')->with('success', $pesan);
    }

    /**
     * Menutup lowongan kerja aktif (UC-12).
     */
    public function tutup(Request $request, Lowongan $lowongan): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $klien = $user->klienProfile;

        if (! $klien || $lowongan->klien_profile_id !== $klien->id) {
            abort(403, 'Akses ditolak: Anda tidak memiliki wewenang atas lowongan ini.');
        }

        $this->lowonganService->tutupLowongan($klien, $lowongan);

        return redirect()->back()->with('success', 'Lowongan berhasil ditutup dan tidak lagi menerima lamaran baru.');
    }

    /**
     * Membatalkan lowongan kerja (UC-12).
     */
    public function batalkan(Request $request, Lowongan $lowongan): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $klien = $user->klienProfile;

        if (! $klien || $lowongan->klien_profile_id !== $klien->id) {
            abort(403, 'Akses ditolak: Anda tidak memiliki wewenang atas lowongan ini.');
        }

        $this->lowonganService->batalkanLowongan($klien, $lowongan);

        return redirect()->back()->with('success', 'Lowongan kerja berhasil dibatalkan.');
    }

    /**
     * Menghapus lowongan dengan Soft Deletes (UC-12).
     */
    public function destroy(Request $request, Lowongan $lowongan): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $klien = $user->klienProfile;

        if (! $klien || $lowongan->klien_profile_id !== $klien->id) {
            abort(403, 'Akses ditolak: Anda tidak memiliki wewenang atas lowongan ini.');
        }

        $this->lowonganService->hapusLowongan($klien, $lowongan);

        return redirect()->route('lowongan.manage')->with('success', 'Lowongan berhasil dihapus.');
    }

    /**
     * Menggandakan lowongan terbit ke draf baru (UC-36).
     */
    public function duplicate(Request $request, Lowongan $lowongan): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $klien = $user->klienProfile;

        if (! $klien || $lowongan->klien_profile_id !== $klien->id) {
            abort(403, 'Akses ditolak: Anda tidak memiliki wewenang atas lowongan ini.');
        }

        $salinan = $this->lowonganService->gandakanLowongan($klien, $lowongan);

        return redirect()->route('lowongan.edit', $salinan->id)
            ->with('success', 'Lowongan berhasil digandakan ke draf baru. Silakan lengkapi tenggat waktu sebelum diterbitkan.');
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
