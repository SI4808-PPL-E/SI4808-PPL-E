<?php

declare(strict_types=1);

namespace App\Modules\Lowongan\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Lowongan\Requests\StoreLowonganRequest;
use App\Modules\Lowongan\Services\LowonganService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class JobController extends Controller
{
    public function __construct(
        protected LowonganService $lowonganService
    ) {}

    /**
     * Menampilkan form pembuatan lowongan baru.
     */
    public function create(): Response
    {
        $kategori = $this->lowonganService->getKategoriAktif();

        return Inertia::render('lowongan/create', [
            'kategori' => $kategori,
        ]);
    }

    /**
     * Menyimpan lowongan baru sebagai draf atau langsung terbit.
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
}
