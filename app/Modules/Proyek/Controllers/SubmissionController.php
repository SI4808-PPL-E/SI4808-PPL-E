<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Proyek\Models\Milestone;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Models\Submission;
use App\Modules\Proyek\Requests\MintaPerbaikanRequest;
use App\Modules\Proyek\Requests\StoreSubmissionRequest;
use App\Modules\Proyek\Requests\TerimaBuktiKerjaRequest;
use App\Modules\Proyek\Services\SubmissionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SubmissionController extends Controller
{
    public function __construct(private SubmissionService $service) {}

    public function store(StoreSubmissionRequest $request, Proyek $proyek, Milestone $milestone): RedirectResponse
    {
        $this->service->kirim($proyek, $milestone, $request->validated(), $request->user()->id);

        return back()->with('success', 'Bukti kerja berhasil dikirim.');
    }

    public function download(Proyek $proyek, Milestone $milestone, Submission $submission): StreamedResponse
    {
        Gate::authorize('viewAny', [Submission::class, $proyek]);

        $disk = Storage::disk('local');
        $path = $submission->file_path;
        abort_unless($path !== null && $disk->exists($path), 404);

        return $disk->download($path, 'bukti-kerja-'.$submission->id.'.'.pathinfo($path, PATHINFO_EXTENSION), [
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    public function mintaPerbaikan(MintaPerbaikanRequest $request, Proyek $proyek, Milestone $milestone, Submission $submission): RedirectResponse
    {
        $this->service->mintaPerbaikan($proyek, $milestone, $submission, $request->validated('umpan_balik_klien'), $request->user()->id);

        return back()->with('success', 'Permintaan perbaikan berhasil disimpan.');
    }

    public function terima(TerimaBuktiKerjaRequest $request, Proyek $proyek, Milestone $milestone, Submission $submission): RedirectResponse
    {
        $this->service->terima($proyek, $milestone, $submission, $request->user()->id);

        return back()->with('success', 'Hasil milestone diterima. Dana tidak berpindah.');
    }
}
