<?php

declare(strict_types=1);

namespace App\Modules\Verifikasi\Services;

use App\Models\User;
use App\Modules\Konfigurasi\Services\ConfigurationService;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\TingkatPengalaman;
use App\Modules\Shared\Models\LogAktivitas;
use App\Modules\Shared\Services\LogAktivitasService;
use App\Modules\Verifikasi\Enums\StatusPengajuan;
use App\Modules\Verifikasi\Models\DokumenVerifikasi;
use App\Modules\Verifikasi\Models\PengajuanVerifikasi;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class TinjauVerifikasiService
{
    private const LABEL_JALUR = [
        'akademik' => 'Jalur Akademik',
        'profesional' => 'Jalur Profesional Mandiri',
    ];

    public function __construct(
        private readonly ConfigurationService $configurationService,
        private readonly LogAktivitasService $logAktivitasService,
    ) {}

    /**
     * @return array{Pending:int,Approved:int,Rejected:int,Dibatalkan:int,total:int}
     */
    public function ringkasanStatus(): array
    {
        $jumlah = PengajuanVerifikasi::query()
            ->selectRaw('status, COUNT(*) AS total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $ringkasan = ['total' => 0];

        foreach (StatusPengajuan::cases() as $status) {
            $ringkasan[$status->value] = (int) ($jumlah[$status->value] ?? 0);
            $ringkasan['total'] += $ringkasan[$status->value];
        }

        return $ringkasan;
    }

    /**
     * @return LengthAwarePaginator<int, array<string, mixed>>
     */
    public function antrean(?StatusPengajuan $status, int $perHalaman = 15): LengthAwarePaginator
    {
        return PengajuanVerifikasi::query()
            ->with(['freelancerProfile.user:id,name,email', 'reviewer:id,name'])
            ->withCount('dokumen')
            ->when($status, fn ($query) => $query->where('status', $status))
            ->orderByRaw("CASE WHEN status = 'Pending' THEN 0 ELSE 1 END")
            ->orderBy('created_at')
            ->orderBy('id')
            ->paginate($perHalaman)
            ->withQueryString()
            ->through(fn (PengajuanVerifikasi $pengajuan): array => $this->ringkasPengajuan($pengajuan));
    }

    /**
     * @return array<string, mixed>
     */
    public function detail(PengajuanVerifikasi $pengajuan): array
    {
        $pengajuan->load([
            'freelancerProfile.user',
            'freelancerProfile.tingkatPengalaman',
            'reviewer:id,name',
            'dokumen.jenisDokumen',
        ]);

        $profil = $pengajuan->freelancerProfile;

        return [
            'pengajuan' => [
                ...$this->ringkasPengajuan($pengajuan),
                'alasan_penolakan' => $pengajuan->alasan_penolakan,
                'waktu_tinjau' => $pengajuan->waktu_tinjau?->toIso8601String(),
                'reviewer' => $pengajuan->reviewer?->name,
            ],
            'freelancer' => [
                'nama' => $profil?->user?->name,
                'email' => $profil?->user?->email,
                'bio' => $profil?->bio,
                'total_bulan_pengalaman' => $profil?->total_bulan_pengalaman ?? 0,
                'status_verifikasi' => $profil?->status_verifikasi,
                'tingkat' => $profil?->tingkatPengalaman?->nama,
                'tingkat_id' => $profil?->tingkat_id,
            ],
            'dokumen' => $pengajuan->dokumen
                ->map(fn (DokumenVerifikasi $dokumen): array => $this->ringkasDokumen($dokumen, $pengajuan))
                ->values()
                ->all(),
            'riwayat' => $this->riwayat($pengajuan),
            'tingkat' => $this->tingkatUntukForm(),
        ];
    }

    /**
     * @throws ValidationException
     */
    public function setujui(User $admin, PengajuanVerifikasi $pengajuan, int $tingkatId): PengajuanVerifikasi
    {
        return DB::transaction(function () use ($admin, $pengajuan, $tingkatId): PengajuanVerifikasi {
            $pengajuan = $this->kunciPengajuan($pengajuan);
            $this->pastikanMasihPending($pengajuan);

            $profil = FreelancerProfile::query()
                ->whereKey($pengajuan->freelancer_profile_id)
                ->lockForUpdate()
                ->firstOrFail();

            $tingkat = $this->configurationService->validasiTingkat(
                $tingkatId,
                $profil->total_bulan_pengalaman
            );

            $dataLamaPengajuan = $this->dataPengajuan($pengajuan);
            $dataLamaProfil = $this->dataProfil($profil);

            $pengajuan->update([
                'status' => StatusPengajuan::APPROVED,
                'alasan_penolakan' => null,
                'reviewed_by' => $admin->id,
                'waktu_tinjau' => now(),
            ]);

            $profil->update([
                'status_verifikasi' => StatusPengajuan::APPROVED->value,
                'tingkat_id' => $tingkat->id,
                'reviewed_at' => now(),
            ]);

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'SETUJUI_VERIFIKASI',
                entitas: $pengajuan,
                dataLama: $dataLamaPengajuan,
                dataBaru: $this->dataPengajuan($pengajuan->refresh()) + ['tingkat' => $tingkat->nama]
            );

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'TETAPKAN_TINGKAT',
                entitas: $profil,
                dataLama: $dataLamaProfil,
                dataBaru: $this->dataProfil($profil->refresh())
            );

            return $pengajuan;
        });
    }

    /**
     * @throws ValidationException
     */
    public function tolak(User $admin, PengajuanVerifikasi $pengajuan, string $alasan): PengajuanVerifikasi
    {
        return DB::transaction(function () use ($admin, $pengajuan, $alasan): PengajuanVerifikasi {
            $pengajuan = $this->kunciPengajuan($pengajuan);
            $this->pastikanMasihPending($pengajuan);

            $profil = FreelancerProfile::query()
                ->whereKey($pengajuan->freelancer_profile_id)
                ->lockForUpdate()
                ->firstOrFail();

            $dataLamaPengajuan = $this->dataPengajuan($pengajuan);
            $dataLamaProfil = $this->dataProfil($profil);

            $pengajuan->update([
                'status' => StatusPengajuan::REJECTED,
                'alasan_penolakan' => $alasan,
                'reviewed_by' => $admin->id,
                'waktu_tinjau' => now(),
            ]);

            $profil->update([
                'status_verifikasi' => StatusPengajuan::REJECTED->value,
                'reviewed_at' => now(),
            ]);

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'TOLAK_VERIFIKASI',
                entitas: $pengajuan,
                dataLama: $dataLamaPengajuan,
                dataBaru: $this->dataPengajuan($pengajuan->refresh())
            );

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'TOLAK_STATUS_PROFIL',
                entitas: $profil,
                dataLama: $dataLamaProfil,
                dataBaru: $this->dataProfil($profil->refresh())
            );

            return $pengajuan;
        });
    }

    /**
     * @throws ValidationException
     */
    public function ubahTingkat(User $admin, PengajuanVerifikasi $pengajuan, int $tingkatId): PengajuanVerifikasi
    {
        return DB::transaction(function () use ($admin, $pengajuan, $tingkatId): PengajuanVerifikasi {
            $pengajuan = $this->kunciPengajuan($pengajuan);

            if ($pengajuan->status !== StatusPengajuan::APPROVED) {
                throw ValidationException::withMessages([
                    'tingkat_id' => 'Tingkat hanya dapat diubah pada pengajuan yang sudah disetujui.',
                ]);
            }

            $profil = FreelancerProfile::query()
                ->whereKey($pengajuan->freelancer_profile_id)
                ->lockForUpdate()
                ->firstOrFail();

            $tingkat = $this->configurationService->validasiTingkat(
                $tingkatId,
                $profil->total_bulan_pengalaman
            );

            if ($profil->tingkat_id === $tingkat->id) {
                return $pengajuan;
            }

            $dataLama = $this->dataProfil($profil);
            $profil->update(['tingkat_id' => $tingkat->id]);

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'UBAH_TINGKAT_PROFIL',
                entitas: $profil,
                dataLama: $dataLama,
                dataBaru: $this->dataProfil($profil->refresh())
            );

            return $pengajuan;
        });
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function riwayat(PengajuanVerifikasi $pengajuan): array
    {
        return LogAktivitas::query()
            ->with('user:id,name')
            ->where('entitas_tipe', PengajuanVerifikasi::class)
            ->where('entitas_id', $pengajuan->getKey())
            ->orderBy('created_at')
            ->orderBy('id')
            ->get()
            ->map(fn (LogAktivitas $log): array => [
                'aksi' => $log->aksi,
                'waktu' => $log->created_at?->toIso8601String(),
                'oleh' => $log->user?->name,
                'status' => $log->data_baru['status'] ?? null,
                'alasan' => $log->data_baru['alasan_penolakan'] ?? null,
            ])
            ->all();
    }

    /**
     * @return list<array{id:int,nama:string,rentang_bulan_min:int,rentang_bulan_max:?int,kuota_lamaran_harian:int}>
     */
    private function tingkatUntukForm(): array
    {
        return $this->configurationService->daftarTingkat()
            ->map(fn (TingkatPengalaman $tingkat): array => [
                'id' => $tingkat->id,
                'nama' => $tingkat->nama,
                'rentang_bulan_min' => $tingkat->rentang_bulan_min,
                'rentang_bulan_max' => $tingkat->rentang_bulan_max,
                'kuota_lamaran_harian' => $this->configurationService->kuotaLamaranHarianEfektif($tingkat),
            ])
            ->values()
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function ringkasPengajuan(PengajuanVerifikasi $pengajuan): array
    {
        $profil = $pengajuan->freelancerProfile;

        return [
            'id' => $pengajuan->id,
            'nomor' => sprintf('#VER-%05d', $pengajuan->id),
            'jalur' => $pengajuan->jalur->value,
            'jalur_label' => self::LABEL_JALUR[$pengajuan->jalur->value] ?? $pengajuan->jalur->value,
            'status' => $pengajuan->status->value,
            'freelancer' => $profil?->user?->name,
            'email' => $profil?->user?->email,
            'total_bulan_pengalaman' => $profil?->total_bulan_pengalaman ?? 0,
            'jumlah_dokumen' => $pengajuan->dokumen_count ?? $pengajuan->dokumen()->count(),
            'diajukan_pada' => $pengajuan->created_at?->toIso8601String(),
            'hari_menunggu' => $pengajuan->status === StatusPengajuan::PENDING
                ? (int) floor($pengajuan->created_at?->diffInDays(now()) ?? 0)
                : null,
            'waktu_tinjau' => $pengajuan->waktu_tinjau?->toIso8601String(),
            'reviewer' => $pengajuan->reviewer?->name,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function ringkasDokumen(DokumenVerifikasi $dokumen, PengajuanVerifikasi $pengajuan): array
    {
        $disk = Storage::disk('local');
        $ada = $disk->exists($dokumen->file_path);

        return [
            'id' => $dokumen->id,
            'jenis' => $dokumen->jenisDokumen?->nama ?? 'Jenis dokumen dihapus',
            'wajib' => (bool) $dokumen->jenisDokumen?->wajib,
            'kelompok_alternatif' => $dokumen->jenisDokumen?->kelompok_alternatif,
            'nama_berkas' => basename($dokumen->file_path),
            'ukuran_byte' => $ada ? $disk->size($dokumen->file_path) : null,
            'ada_berkas' => $ada,
            'kedaluwarsa' => $dokumen->kedaluwarsa?->toDateString(),
            'status_pengajuan' => $pengajuan->status->value,
        ];
    }

    /**
     * @throws ValidationException
     */
    private function pastikanMasihPending(PengajuanVerifikasi $pengajuan): void
    {
        if ($pengajuan->status !== StatusPengajuan::PENDING) {
            throw ValidationException::withMessages([
                'status' => 'Pengajuan ini sudah diputuskan dan tidak dapat ditinjau ulang.',
            ]);
        }
    }

    private function kunciPengajuan(PengajuanVerifikasi $pengajuan): PengajuanVerifikasi
    {
        return PengajuanVerifikasi::query()
            ->whereKey($pengajuan->getKey())
            ->lockForUpdate()
            ->firstOrFail();
    }

    /**
     * @return array<string, mixed>
     */
    private function dataPengajuan(PengajuanVerifikasi $pengajuan): array
    {
        return [
            'status' => $pengajuan->status->value,
            'alasan_penolakan' => $pengajuan->alasan_penolakan,
            'reviewed_by' => $pengajuan->reviewed_by,
            'waktu_tinjau' => $pengajuan->waktu_tinjau?->toIso8601String(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function dataProfil(FreelancerProfile $profil): array
    {
        return [
            'status_verifikasi' => $profil->status_verifikasi,
            'tingkat_id' => $profil->tingkat_id,
            'reviewed_at' => $profil->reviewed_at?->toIso8601String(),
        ];
    }
}
