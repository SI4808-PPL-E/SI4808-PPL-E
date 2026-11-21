<?php

declare(strict_types=1);

namespace App\Modules\Profil\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Profil\Services\KlienProfileService;
use Inertia\Inertia;
use Inertia\Response;

class KlienProfileController extends Controller
{
    public function __construct(
        protected KlienProfileService $klienProfileService
    ) {}

    /**
     * Menampilkan profil publik organisasi/UMKM Klien.
     */
    public function show(KlienProfile $klienProfile): Response
    {
        return Inertia::render(
            'profil/klien/show',
            $this->klienProfileService->getPublicProfile($klienProfile)
        );
    }
}
