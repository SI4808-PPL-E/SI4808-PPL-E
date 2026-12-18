<?php

declare(strict_types=1);

namespace App\Modules\Lowongan\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Lamaran\Services\LamaranService;
use App\Modules\Lowongan\Models\Lowongan;
use App\Modules\Lowongan\Models\LowonganTersimpan;
use App\Modules\Lowongan\Requests\UpdateCatatanBookmarkRequest;
use App\Modules\Lowongan\Services\LowonganService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BookmarkController extends Controller
{
    public function __construct(
        protected LowonganService $lowonganService,
        private readonly LamaranService $lamaranService,
    ) {}

    /**
     * Menampilkan daftar lowongan tersimpan beserta catatan strategi (UC-14).
     */
    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $freelancer = $user->freelancerProfile;

        if (! $freelancer) {
            abort(403, 'Akses ditolak: Profil Freelancer tidak ditemukan.');
        }

        $savedJobs = $this->lowonganService->getLowonganTersimpan($freelancer, $request->all());
        $kuota = $this->lamaranService->ringkasanKuota($freelancer);

        return Inertia::render('lowongan/saved', [
            'savedJobs' => $savedJobs,
            'quotaStats' => [
                'kuota_harian' => $kuota['batas'],
                'terpakai' => $kuota['terpakai'],
                'sisa' => $kuota['tersisa'],
                'tier_nama' => $kuota['tingkat'],
            ],
            'filters' => $request->only(['q', 'filter', 'sort']),
        ]);
    }

    /**
     * Menyimpan atau menghapus (toggle) lowongan dari bookmark.
     */
    public function toggle(Request $request, Lowongan $lowongan): JsonResponse|RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $freelancer = $user->freelancerProfile;

        if (! $freelancer) {
            abort(403, 'Akses ditolak: Hanya talenta freelancer yang dapat menyimpan lowongan.');
        }

        $result = $this->lowonganService->toggleBookmark(
            $freelancer,
            $lowongan,
            $request->input('catatan')
        );

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json($result);
        }

        return back()->with('success', $result['message']);
    }

    /**
     * Memperbarui catatan strategi pribadi pada kartu lowongan tersimpan.
     */
    public function updateCatatan(UpdateCatatanBookmarkRequest $request, LowonganTersimpan $bookmark): JsonResponse|RedirectResponse
    {
        $this->lowonganService->updateCatatanBookmark(
            $request->user()->freelancerProfile,
            $bookmark,
            $request->validated('catatan'),
        );

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Catatan strategi pribadi berhasil disimpan.',
            ]);
        }

        return back()->with('success', 'Catatan strategi pribadi berhasil disimpan.');
    }

    /**
     * Menghapus sebuah item bookmark dari daftar tersimpan.
     */
    public function destroy(Request $request, LowonganTersimpan $bookmark): JsonResponse|RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $freelancer = $user->freelancerProfile;

        if (! $freelancer) {
            abort(403, 'Akses ditolak: Profil Freelancer tidak ditemukan.');
        }

        $this->lowonganService->hapusBookmark($freelancer, $bookmark);

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Lowongan dihapus dari daftar tersimpan.',
            ]);
        }

        return back()->with('success', 'Lowongan dihapus dari daftar tersimpan.');
    }

    /**
     * Menghapus seluruh item bookmark milik freelancer yang sedang aktif.
     */
    public function destroyAll(Request $request): JsonResponse|RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $freelancer = $user->freelancerProfile;

        if (! $freelancer) {
            abort(403, 'Akses ditolak: Profil Freelancer tidak ditemukan.');
        }

        $total = $this->lowonganService->hapusSemuaBookmark($freelancer);

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => "Seluruh ({$total}) lowongan tersimpan berhasil dihapus.",
            ]);
        }

        return back()->with('success', "Seluruh ({$total}) lowongan tersimpan berhasil dihapus.");
    }
}
