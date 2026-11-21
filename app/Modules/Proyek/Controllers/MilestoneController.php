<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Proyek\Enums\StatusTask;
use App\Modules\Proyek\Models\Milestone;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Requests\StoreMilestoneRequest;
use App\Modules\Proyek\Requests\UpdateMilestoneRequest;
use App\Modules\Proyek\Services\MilestoneService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class MilestoneController extends Controller
{
    public function __construct(
        protected MilestoneService $milestoneService
    ) {}

    /**
     * Tambah task milestone baru (Klien pemilik proyek).
     */
    public function store(StoreMilestoneRequest $request, Proyek $proyek): RedirectResponse
    {
        $this->milestoneService->createTask($proyek, $request->validated());

        return back()->with('success', 'Milestone baru berhasil ditambahkan.');
    }

    /**
     * Ubah detail task milestone (Klien pemilik proyek).
     */
    public function update(UpdateMilestoneRequest $request, Proyek $proyek, Milestone $milestone): RedirectResponse
    {
        // Pastikan milestone milik proyek yang sama
        if ($milestone->proyek_id !== $proyek->id) {
            abort(404);
        }

        $this->milestoneService->updateTask($milestone, $request->validated());

        return back()->with('success', 'Milestone berhasil diperbarui.');
    }

    /**
     * Hapus task milestone (Klien pemilik proyek, NFR-12 dicatat di log audit).
     */
    public function destroy(Request $request, Proyek $proyek, Milestone $milestone): RedirectResponse
    {
        if ($milestone->proyek_id !== $proyek->id) {
            abort(404);
        }

        Gate::authorize('delete', $milestone);

        $this->milestoneService->deleteTask($milestone, $request->user()->id);

        return back()->with('success', 'Milestone berhasil dihapus.');
    }

    /**
     * Tandai task milestone menjadi Done (Freelancer pemilik proyek).
     */
    public function tandaiDone(Request $request, Proyek $proyek, Milestone $milestone): RedirectResponse
    {
        if ($milestone->proyek_id !== $proyek->id) {
            abort(404);
        }

        Gate::authorize('tandaiDone', $milestone);

        $this->milestoneService->tandaiDone($milestone);

        return back()->with('success', 'Task berhasil ditandai Selesai (Done).');
    }

    /**
     * Perbarui kolom progres task milestone di papan Kanban (Freelancer pemilik proyek).
     */
    public function ubahStatus(Request $request, Proyek $proyek, Milestone $milestone): RedirectResponse
    {
        if ($milestone->proyek_id !== $proyek->id) {
            abort(404);
        }

        Gate::authorize('tandaiDone', $milestone);

        $validated = $request->validate([
            'status' => ['required', 'string', 'in:To-Do,In Progress,In Review,Done'],
        ]);

        $targetStatus = StatusTask::from($validated['status']);
        $this->milestoneService->ubahStatus($milestone, $targetStatus);

        return back()->with('success', "Status task diperbarui ke {$targetStatus->value}.");
    }
}
