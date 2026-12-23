<?php

declare(strict_types=1);

namespace App\Modules\Lowongan\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Lowongan\Models\TalentaTersimpan;
use App\Modules\Lowongan\Requests\ToggleTalentaTersimpanRequest;
use App\Modules\Lowongan\Requests\UpdateCatatanTalentaRequest;
use App\Modules\Lowongan\Services\TalentaService;
use App\Modules\Profil\Models\FreelancerProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class TalentaController extends Controller
{
    public function __construct(
        protected TalentaService $talentaService
    ) {}

    /**
     * Menampilkan halaman penelusuran talenta Freelancer terverifikasi (PBI-M3-04).
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', TalentaTersimpan::class);

        /** @var User $user */
        $user = $request->user();
        $klien = $user->klienProfile;

        if (! $klien) {
            abort(403, 'Akses ditolak: Profil Klien tidak ditemukan.');
        }

        $filters = [
            'q' => (string) ($request->input('q') ?? ''),
            'tingkat' => $request->filled('tingkat') ? (string) $request->input('tingkat') : '',
            'skill' => $request->filled('skill') ? (string) $request->input('skill') : '',
            'sort' => (string) ($request->input('sort') ?? 'terbaru'),
        ];

        $talentaList = $this->talentaService->telusuriTalenta($klien, $filters, 12);
        $tingkatList = $this->talentaService->getTingkatPengalamanList();
        $keahlianList = $this->talentaService->getKeahlianAktifList();
        $shortlistCount = TalentaTersimpan::where('klien_profile_id', $klien->id)->count();

        return Inertia::render('talenta/index', [
            'talentaList' => $talentaList,
            'tingkatList' => $tingkatList->values()->all(),
            'keahlianList' => $keahlianList->values()->all(),
            'shortlistCount' => $shortlistCount,
            'filters' => $filters,
        ]);
    }

    /**
     * Menampilkan daftar talenta tersimpan (shortlist) milik Klien (PBI-M3-04).
     */
    public function tersimpan(Request $request): Response
    {
        Gate::authorize('viewAny', TalentaTersimpan::class);

        /** @var User $user */
        $user = $request->user();
        $klien = $user->klienProfile;

        if (! $klien) {
            abort(403, 'Akses ditolak: Profil Klien tidak ditemukan.');
        }

        $filters = [
            'q' => (string) ($request->input('q') ?? ''),
        ];

        $shortlist = $this->talentaService->getShortlistKlien($klien, $filters);
        $totalShortlist = TalentaTersimpan::where('klien_profile_id', $klien->id)->count();

        return Inertia::render('talenta/tersimpan', [
            'shortlist' => $shortlist,
            'totalShortlist' => $totalShortlist,
            'filters' => $filters,
        ]);
    }

    /**
     * Toggle simpan / hapus talenta dari shortlist secara idempoten.
     */
    public function toggle(ToggleTalentaTersimpanRequest $request, FreelancerProfile $freelancerProfile): JsonResponse|RedirectResponse
    {
        Gate::authorize('create', TalentaTersimpan::class);

        /** @var User $user */
        $user = $request->user();
        $klien = $user->klienProfile;

        $result = $this->talentaService->toggleShortlist(
            $klien,
            $freelancerProfile,
            $request->validated('catatan')
        );

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json($result);
        }

        return back()->with('success', $result['message']);
    }

    /**
     * Menyimpan talenta ke shortlist secara idempoten (POST /talenta/tersimpan).
     */
    public function store(ToggleTalentaTersimpanRequest $request): JsonResponse|RedirectResponse
    {
        Gate::authorize('create', TalentaTersimpan::class);

        $validated = $request->validated();
        $freelancerProfileId = $validated['freelancer_profile_id'] ?? null;

        if (! $freelancerProfileId) {
            abort(422, 'ID profil talenta wajib diisi.');
        }

        $freelancerProfile = FreelancerProfile::findOrFail($freelancerProfileId);

        /** @var User $user */
        $user = $request->user();
        $klien = $user->klienProfile;

        $result = $this->talentaService->simpanShortlistIdempoten(
            $klien,
            $freelancerProfile,
            $validated['catatan'] ?? null
        );

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json([
                'status' => $result['status'],
                'shortlist_id' => $result['shortlist']->id,
                'message' => $result['message'],
            ]);
        }

        return back()->with('success', $result['message']);
    }

    /**
     * Memperbarui catatan pribadi pada item shortlist milik Klien.
     */
    public function updateCatatan(UpdateCatatanTalentaRequest $request, TalentaTersimpan $talentaTersimpan): JsonResponse|RedirectResponse
    {
        Gate::authorize('update', $talentaTersimpan);

        /** @var User $user */
        $user = $request->user();
        $klien = $user->klienProfile;

        $this->talentaService->updateCatatan(
            $klien,
            $talentaTersimpan,
            $request->validated('catatan')
        );

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json([
                'success' => true,
                'message' => 'Catatan shortlist berhasil diperbarui.',
            ]);
        }

        return back()->with('success', 'Catatan shortlist berhasil diperbarui.');
    }

    /**
     * Menghapus talenta dari shortlist milik Klien.
     */
    public function destroy(Request $request, TalentaTersimpan $talentaTersimpan): JsonResponse|RedirectResponse
    {
        Gate::authorize('delete', $talentaTersimpan);

        /** @var User $user */
        $user = $request->user();
        $klien = $user->klienProfile;

        if (! $klien) {
            abort(403, 'Akses ditolak: Profil Klien tidak ditemukan.');
        }

        $this->talentaService->hapusShortlist($klien, $talentaTersimpan);

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json([
                'success' => true,
                'message' => 'Talenta berhasil dihapus dari daftar shortlist.',
            ]);
        }

        return back()->with('success', 'Talenta berhasil dihapus dari daftar shortlist.');
    }
}
