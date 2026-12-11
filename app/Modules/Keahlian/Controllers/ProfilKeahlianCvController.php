<?php

declare(strict_types=1);

namespace App\Modules\Keahlian\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Keahlian\Policies\FreelancerCvPolicy;
use App\Modules\Keahlian\Requests\UnggahCvRequest;
use App\Modules\Keahlian\Requests\UpdateProfilKeahlianRequest;
use App\Modules\Keahlian\Services\ProfilKeahlianCvService;
use App\Modules\Profil\Models\FreelancerProfile;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ProfilKeahlianCvController extends Controller
{
    public function __construct(
        private readonly ProfilKeahlianCvService $profilKeahlianCvService,
        private readonly FreelancerCvPolicy $freelancerCvPolicy
    ) {}

    public function index(Request $request): Response
    {
        $profile = $request->user()->freelancerProfile;
        abort_unless($profile, 404, 'Profil freelancer tidak ditemukan.');

        return Inertia::render(
            'freelancer/keahlian-cv/index',
            $this->profilKeahlianCvService->dataHalaman($profile)
        );
    }

    public function updateSkills(UpdateProfilKeahlianRequest $request): RedirectResponse
    {
        $profile = $request->user()->freelancerProfile;
        abort_unless($profile, 404, 'Profil freelancer tidak ditemukan.');

        $this->profilKeahlianCvService->perbaruiKeahlian(
            $request->user(),
            $profile,
            $request->validated('keahlian_ids')
        );

        return back()->with('success', 'Skill profil berhasil diperbarui.');
    }

    public function uploadCv(UnggahCvRequest $request): RedirectResponse
    {
        $profile = $request->user()->freelancerProfile;
        abort_unless($profile, 404, 'Profil freelancer tidak ditemukan.');

        $this->profilKeahlianCvService->unggahCv(
            $request->user(),
            $profile,
            $request->file('cv')
        );

        return back()->with('success', 'CV berhasil disimpan.');
    }

    public function deleteCv(Request $request): RedirectResponse
    {
        abort_unless($request->user()->isFreelancer(), 403);
        $profile = $request->user()->freelancerProfile;
        abort_unless($profile, 404, 'Profil freelancer tidak ditemukan.');

        $this->profilKeahlianCvService->hapusCv($request->user(), $profile);

        return back()->with('success', 'CV berhasil dihapus.');
    }

    public function downloadCv(Request $request, FreelancerProfile $profile): StreamedResponse
    {
        abort_unless($this->freelancerCvPolicy->view($request->user(), $profile), 403);

        return $this->profilKeahlianCvService->unduhCv($request->user(), $profile);
    }
}
