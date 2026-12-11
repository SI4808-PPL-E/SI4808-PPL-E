<?php

declare(strict_types=1);

namespace App\Modules\Profil\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Konfigurasi\Models\Keahlian;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Requests\UpdateFreelancerProfileRequest;
use App\Modules\Profil\Services\FreelancerProfileService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class FreelancerProfileController extends Controller
{
    public function __construct(
        protected FreelancerProfileService $profileService
    ) {}

    /**
     * Menampilkan halaman pengelolaan profil freelancer.
     */
    public function edit(Request $request): Response
    {
        $user = $request->user();
        $profile = $user->freelancerProfile;

        abort_unless($profile, 404, 'Profil freelancer tidak ditemukan.');

        $profile->load([
            'riwayatPendidikan' => fn ($q) => $q->orderBy('tahun_lulus', 'desc'),
            'pengalamanKerja' => fn ($q) => $q->orderBy('tanggal_mulai', 'desc'),
            'portofolio' => fn ($q) => $q->latest(),
            'tingkatPengalaman',
        ]);

        return Inertia::render('profil/freelancer/edit', [
            'profile' => [
                'id' => $profile->id,
                'user_id' => $profile->user_id,
                'name' => $user->name,
                'email' => $user->email,
                'bio' => $profile->bio,
                'foto_path' => $profile->foto_path,
                'status_verifikasi' => $profile->status_verifikasi,
                'total_bulan_pengalaman' => $profile->total_bulan_pengalaman,
                'tingkat_pengalaman' => $profile->tingkatPengalaman?->nama ?? null,
            ],
            'pendidikan' => $profile->riwayatPendidikan,
            'pengalaman' => $profile->pengalamanKerja,
            'portofolio' => $profile->portofolio,
        ]);
    }

    /**
     * Menampilkan halaman pengelolaan riwayat pendidikan dan pengalaman kerja (PBI-M1-02).
     */
    public function pendidikanPengalaman(Request $request): Response
    {
        $user = $request->user();
        $profile = $user->freelancerProfile;

        abort_unless($profile, 404, 'Profil freelancer tidak ditemukan.');

        $profile->load([
            'riwayatPendidikan' => fn ($q) => $q->orderBy('tahun_lulus', 'desc'),
            'pengalamanKerja' => fn ($q) => $q->orderBy('tanggal_mulai', 'desc'),
            'tingkatPengalaman',
        ]);

        return Inertia::render('profil/freelancer/pendidikan-pengalaman', [
            'profile' => [
                'id' => $profile->id,
                'user_id' => $profile->user_id,
                'name' => $user->name,
                'email' => $user->email,
                'bio' => $profile->bio,
                'foto_path' => $profile->foto_path,
                'status_verifikasi' => $profile->status_verifikasi,
                'total_bulan_pengalaman' => $profile->total_bulan_pengalaman,
                'tingkat_pengalaman' => $profile->tingkatPengalaman?->nama ?? null,
            ],
            'pendidikan' => $profile->riwayatPendidikan,
            'pengalaman' => $profile->pengalamanKerja,
        ]);
    }

    /**
     * Memperbarui biodata dan/atau foto profil freelancer.
     */
    public function update(UpdateFreelancerProfileRequest $request): RedirectResponse
    {
        $profile = $request->user()->freelancerProfile;

        abort_unless($profile, 404, 'Profil freelancer tidak ditemukan.');

        $this->profileService->updateBioAndPhoto(
            profile: $profile,
            bio: $request->input('bio'),
            photo: $request->file('foto')
        );

        return back()->with('success', 'Profil berhasil diperbarui.');
    }

    /**
     * Menghapus foto profil freelancer.
     */
    public function destroyPhoto(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user->isFreelancer(), 403);

        $profile = $user->freelancerProfile;
        abort_unless($profile, 404);

        $this->profileService->deletePhoto($profile);

        return back()->with('success', 'Foto profil berhasil dihapus.');
    }

    /**
     * Menampilkan file foto profil freelancer milik user aktif dari disk privat.
     */
    public function photo(Request $request): StreamedResponse
    {
        $profile = $request->user()->freelancerProfile;
        abort_unless($profile, 404);

        return $this->profileService->getPhotoResponse($profile);
    }

    /**
     * Menampilkan file foto profil publik freelancer dari disk privat.
     */
    public function showPhoto(FreelancerProfile $profile): StreamedResponse
    {
        return $this->profileService->getPhotoResponse($profile);
    }

    /**
     * Menampilkan profil publik freelancer untuk Klien, Admin, atau Freelancer lain.
     */
    public function show(User $user): Response
    {
        abort_unless($user->isFreelancer(), 404);

        $profile = $user->freelancerProfile;
        abort_unless($profile, 404);

        $profile->load([
            'riwayatPendidikan' => fn ($q) => $q->orderBy('tahun_lulus', 'desc'),
            'pengalamanKerja' => fn ($q) => $q->orderBy('tanggal_mulai', 'desc'),
            'portofolio' => fn ($q) => $q->latest(),
            'tingkatPengalaman',
            'keahlian' => fn ($q) => $q->orderBy('nama'),
        ]);

        return Inertia::render('profil/freelancer/show', [
            'freelancer' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'bio' => $profile->bio,
                'has_photo' => ! empty($profile->foto_path),
                'photo_url' => ! empty($profile->foto_path) ? route('freelancer-profile.public-photo', $profile) : null,
                'status_verifikasi' => $profile->status_verifikasi,
                'total_bulan_pengalaman' => $profile->total_bulan_pengalaman,
                'tingkat_pengalaman' => $profile->tingkatPengalaman?->nama ?? null,
            ],
            'pendidikan' => $profile->riwayatPendidikan,
            'pengalaman' => $profile->pengalamanKerja,
            'portofolio' => $profile->portofolio,
            'keahlian' => $profile->keahlian->map(fn (Keahlian $keahlian): array => [
                'id' => $keahlian->id,
                'nama' => $keahlian->nama,
            ])->values(),
        ]);
    }
}
