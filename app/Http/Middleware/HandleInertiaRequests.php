<?php

namespace App\Http\Middleware;

use App\Modules\Lowongan\Enums\StatusLowongan;
use App\Modules\Proyek\Enums\StatusProyek;
use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        return array_merge(parent::share($request), [
            ...parent::share($request),
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $request->user(),
            ],
            'nav_counts' => function () use ($request) {
                $user = $request->user();
                if (! $user) {
                    return null;
                }

                if ($user->isFreelancer()) {
                    $profile = $user->freelancerProfile;
                    if (! $profile) {
                        return [
                            'bookmark' => 0,
                            'lamaran' => 0,
                            'proyek_aktif' => 0,
                            'is_terverifikasi' => false,
                            'status_verifikasi' => 'Belum Terverifikasi',
                            'has_foto' => false,
                        ];
                    }

                    $row = DB::selectOne(
                        'SELECT
                            (SELECT COUNT(*) FROM lowongan_tersimpan WHERE freelancer_profile_id = ?) AS bookmark,
                            (SELECT COUNT(*) FROM lamaran WHERE freelancer_profile_id = ?) AS lamaran,
                            (SELECT COUNT(*) FROM proyek WHERE freelancer_profile_id = ? AND status = ?) AS proyek_aktif',
                        [$profile->id, $profile->id, $profile->id, StatusProyek::BERJALAN->value]
                    );

                    return [
                        'bookmark' => (int) ($row->bookmark ?? 0),
                        'lamaran' => (int) ($row->lamaran ?? 0),
                        'proyek_aktif' => (int) ($row->proyek_aktif ?? 0),
                        'is_terverifikasi' => $profile->isTerverifikasi(),
                        'status_verifikasi' => $profile->status_verifikasi ?? 'Belum Terverifikasi',
                        'has_foto' => ! empty($profile->foto_path),
                    ];
                }

                if ($user->isKlien()) {
                    $profile = $user->klienProfile;
                    if (! $profile) {
                        return [
                            'lowongan_aktif' => 0,
                            'pelamar' => 0,
                            'proyek_aktif' => 0,
                        ];
                    }

                    $row = DB::selectOne(
                        'SELECT
                            (SELECT COUNT(*) FROM lowongan WHERE klien_profile_id = ? AND status = ? AND deleted_at IS NULL) AS lowongan_aktif,
                            (SELECT COUNT(*) FROM lamaran INNER JOIN lowongan ON lowongan.id = lamaran.lowongan_id WHERE lowongan.klien_profile_id = ? AND lowongan.deleted_at IS NULL) AS pelamar,
                            (SELECT COUNT(*) FROM proyek WHERE klien_profile_id = ? AND status = ?) AS proyek_aktif',
                        [$profile->id, StatusLowongan::AKTIF->value, $profile->id, $profile->id, StatusProyek::BERJALAN->value]
                    );

                    return [
                        'lowongan_aktif' => (int) ($row->lowongan_aktif ?? 0),
                        'pelamar' => (int) ($row->pelamar ?? 0),
                        'proyek_aktif' => (int) ($row->proyek_aktif ?? 0),
                    ];
                }

                return null;
            },
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ]);
    }
}
