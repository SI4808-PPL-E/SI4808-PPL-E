<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Services;

use App\Models\User;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Proyek\Models\Milestone;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Models\RencanaKerja;
use App\Modules\Proyek\Models\Submission;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class ProyekWorkspaceService
{
    public function __construct(
        private readonly DiskusiProyekService $diskusiService,
        private readonly PenyelesaianProyekService $penyelesaianService,
        private readonly RencanaKerjaService $rencanaKerjaService,
    ) {}

    /**
     * Daftar proyek terpaginasi sesuai peran pengguna.
     *
     * @return LengthAwarePaginator<int, Proyek>
     */
    public function daftarUntukPengguna(User $user): LengthAwarePaginator
    {
        $query = Proyek::query()
            ->with([
                'klienProfile.user:id,name,email',
                'freelancerProfile.user:id,name,email',
                'milestones',
            ])
            ->latest('id');

        if ($user->isKlien()) {
            $query->where('klien_profile_id', $user->klienProfile?->id);
        } elseif ($user->isFreelancer()) {
            $query->where('freelancer_profile_id', $user->freelancerProfile?->id);
        }

        return $query->paginate(10)->withQueryString();
    }

    /**
     * Susun payload lengkap halaman detail workspace proyek.
     *
     * @return array<string, mixed>
     */
    public function dataWorkspace(Proyek $proyek, User $user): array
    {
        $bolehLihatBukti = $user->can('viewAny', [Submission::class, $proyek]);

        $proyek->load([
            'klienProfile.user:id,name,email',
            'freelancerProfile.user:id,name,email',
            'milestones' => fn ($q) => $q->orderBy('deadline', 'asc')->orderBy('id', 'asc'),
            ...($bolehLihatBukti ? ['milestones.submissions' => fn ($q) => $q->latest('id')] : []),
        ]);

        $invoice = $bolehLihatBukti ? Invoice::query()->where('proyek_id', $proyek->id)->first() : null;
        $klienPemilik = $user->isKlien() && $user->klienProfile?->id === $proyek->klien_profile_id;
        $freelancerPemilik = $user->isFreelancer() && $user->freelancerProfile?->id === $proyek->freelancer_profile_id;
        $rencana = RencanaKerja::query()->where('proyek_id', $proyek->id)->first();
        $bolehLihatRencana = $freelancerPemilik || ($klienPemilik && $rencana !== null && $rencana->status !== RencanaKerjaService::STATUS_DRAF);
        $bolehSusunRencana = $freelancerPemilik
            && $proyek->isBerjalan()
            && ! $proyek->milestones()->exists()
            && $rencana?->status !== RencanaKerjaService::STATUS_DITERAPKAN;

        return [
            'rencana' => ! $bolehLihatRencana || $rencana === null
                ? null
                : $rencana->only(['jenis', 'hasil_utama', 'batas_lingkup', 'acuan', 'status', 'catatan_revisi', 'item'])
                    + ['versi_draf' => $rencana->versiDraf()],
            'templateRencana' => $bolehSusunRencana ? $this->rencanaKerjaService->template() : null,
            'escrow' => $invoice?->status->value,
            'penghalangPenyelesaian' => $klienPemilik && $proyek->isBerjalan()
                ? $this->penyelesaianService->penghalangWorkspace($proyek, $invoice)
                : null,
            'proyek' => $this->serialisasiProyek($proyek, $bolehLihatBukti),
            'diskusi' => $this->diskusiService->adalahPartisipan($proyek, $user)
                ? $this->diskusiService->daftar($proyek, $user)
                : $this->diskusiService->daftarKosong(),
            'can' => [
                'manage_task' => $user->can('manageTask', $proyek),
                'tambah_milestone' => $user->can('manageTask', $proyek)
                    && $proyek->isBerjalan()
                    && ! in_array($rencana?->status, [RencanaKerjaService::STATUS_DIAJUKAN, RencanaKerjaService::STATUS_REVISI], true),
                'susun_rencana' => $bolehSusunRencana,
                'setujui_rencana' => $klienPemilik
                    && $proyek->isBerjalan()
                    && $rencana?->status === RencanaKerjaService::STATUS_DIAJUKAN
                    && ! $proyek->milestones()->exists(),
                'lihat_bukti' => $bolehLihatBukti,
                'kirim_bukti' => $proyek->isBerjalan() && $user->can('create', [Submission::class, $proyek]),
                'tinjau_bukti' => $proyek->isBerjalan() && $user->can('review', [Submission::class, $proyek]),
                'is_freelancer' => $user->isFreelancer() && $user->freelancerProfile?->id === $proyek->freelancer_profile_id,
                'is_klien' => $klienPemilik,
            ],
            'authRole' => $user->role->value,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function serialisasiProyek(Proyek $proyek, bool $bolehLihatBukti): array
    {
        return [
            'id' => $proyek->id,
            'status' => $proyek->status->value,
            'is_berjalan' => $proyek->isBerjalan(),
            'harga_disepakati' => (string) $proyek->harga_disepakati,
            'total_bobot_nominal' => $proyek->totalBobotNominal(),
            'tgl_mulai' => $proyek->tgl_mulai?->format('Y-m-d H:i:s'),
            'tgl_selesai' => $proyek->tgl_selesai?->format('Y-m-d H:i:s'),
            'klien' => [
                'nama_organisasi' => $proyek->klienProfile?->nama_organisasi ?? 'Klien',
                'user_name' => $proyek->klienProfile?->user?->name ?? 'Klien',
            ],
            'freelancer' => [
                'user_name' => $proyek->freelancerProfile?->user?->name ?? 'Freelancer',
                'bio' => $proyek->freelancerProfile?->bio,
                'total_bulan_pengalaman' => $proyek->freelancerProfile?->total_bulan_pengalaman ?? 0,
            ],
            'milestones' => $proyek->milestones->map(fn (Milestone $m) => [
                'id' => $m->id,
                'proyek_id' => $m->proyek_id,
                'judul' => $m->judul,
                'bobot_nominal' => (string) $m->bobot_nominal,
                'deadline' => $m->deadline?->format('Y-m-d'),
                'status' => $m->status->value,
                'kriteria_penerimaan' => $m->kriteria_penerimaan,
                'panduan_bukti' => $m->panduan_bukti,
                'can_be_marked_done' => $m->canBeMarkedDone(),
                'bukti' => $bolehLihatBukti ? $m->submissions->map(fn (Submission $submission) => [
                    'id' => $submission->id,
                    'diterima_klien_pada' => $submission->diterima_klien_pada?->toIso8601String(),
                    'unduh_url' => $submission->file_path === null ? null : route('proyek.bukti.download', [$proyek, $m, $submission]),
                    'tautan' => $submission->tautan,
                    'catatan_freelancer' => $submission->catatan_freelancer,
                    'umpan_balik_klien' => $submission->umpan_balik_klien,
                    'dikirim_pada' => $submission->created_at?->toIso8601String(),
                ]) : [],
            ]),
        ];
    }
}
