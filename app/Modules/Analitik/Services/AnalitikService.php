<?php

declare(strict_types=1);

namespace App\Modules\Analitik\Services;

use App\Models\User;
use App\Modules\Analitik\Models\LaporanTersimpan;
use App\Modules\Shared\Services\LogAktivitasService;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;

class AnalitikService
{
    public function __construct(
        private readonly LogAktivitasService $logAktivitasService
    ) {}

    /**
     * @return array{
     *     periode:array{dari:string,sampai:string},
     *     filter:array{mode_lowongan:?string},
     *     ringkasan:array<string,mixed>,
     *     funnel:list<array{key:string,label:string,jumlah:int,konversi_dari_sebelumnya:float|null}>,
     *     tren:array<string,array<int,array{tanggal:string,jumlah:int}>>,
     *     escrow:array{status:string,jumlah:null,pesan:string}
     * }
     */
    public function ringkasan(CarbonImmutable $dari, CarbonImmutable $sampai, ?string $modeLowongan = null): array
    {
        $awal = $dari->startOfDay();
        $akhir = $sampai->endOfDay();

        $pendaftar = $this->pendaftarQuery($awal, $akhir);
        $verifikasi = $this->verifikasiQuery($awal, $akhir);
        $lowongan = $this->lowonganQuery($awal, $akhir, $modeLowongan);
        $lamaran = $this->lamaranQuery($awal, $akhir, $modeLowongan);
        $proyek = $this->proyekQuery($awal, $akhir, $modeLowongan);
        $funnel = $this->funnelLamaran($awal, $akhir, $modeLowongan);

        return [
            'periode' => [
                'dari' => $awal->toDateString(),
                'sampai' => $akhir->toDateString(),
            ],
            'filter' => [
                'mode_lowongan' => $modeLowongan,
            ],
            'ringkasan' => [
                'pendaftar' => (clone $pendaftar)->count(),
                'hasil_verifikasi' => $this->jumlahPerStatus(clone $verifikasi, 'pengajuan_verifikasi.status'),
                'lowongan' => [
                    'total' => (clone $lowongan)->count(),
                    'status' => $this->jumlahPerStatus(clone $lowongan, 'lowongan.status'),
                ],
                'lamaran' => [
                    'total' => (clone $lamaran)->count(),
                    'status' => $this->jumlahPerStatus(clone $lamaran, 'lamaran.status'),
                ],
                'proyek' => [
                    'total' => (clone $proyek)->count(),
                    'status' => $this->jumlahPerStatus(clone $proyek, 'proyek.status'),
                ],
            ],
            'funnel' => $funnel,
            'tren' => [
                'pendaftar' => $this->tren(clone $pendaftar, 'users.created_at'),
                'hasil_verifikasi' => $this->tren(clone $verifikasi, 'pengajuan_verifikasi.waktu_tinjau'),
                'lowongan' => $this->tren(clone $lowongan, 'lowongan.created_at'),
                'lamaran' => $this->tren(clone $lamaran, 'lamaran.created_at'),
                'proyek' => $this->tren(clone $proyek, 'proyek.created_at'),
            ],
            'escrow' => [
                'status' => 'menunggu_integrasi_modul_6',
                'jumlah' => null,
                'pesan' => 'Data perputaran escrow belum tersedia karena skema Modul 6 belum terintegrasi.',
            ],
        ];
    }

    /**
     * @return Collection<int, LaporanTersimpan>
     */
    public function daftarLaporan(int $adminId): Collection
    {
        return LaporanTersimpan::query()
            ->where('admin_id', $adminId)
            ->orderByDesc('updated_at')
            ->get(['id', 'admin_id', 'nama', 'filter', 'periode', 'created_at', 'updated_at']);
    }

    /**
     * @param  array{nama:string,filter:array,periode:array}  $data
     */
    public function simpanLaporan(User $admin, array $data): LaporanTersimpan
    {
        return DB::transaction(function () use ($admin, $data): LaporanTersimpan {
            $laporan = LaporanTersimpan::query()->create([
                'admin_id' => $admin->id,
                'nama' => $data['nama'],
                'filter' => $data['filter'],
                'periode' => $data['periode'],
            ]);

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'SIMPAN_LAPORAN_ANALITIK',
                entitas: $laporan,
                dataBaru: $this->dataAuditLaporan($laporan)
            );

            return $laporan;
        });
    }

    /**
     * @param  array{nama:string,filter:array,periode:array}  $data
     */
    public function perbaruiLaporan(User $admin, LaporanTersimpan $laporan, array $data): LaporanTersimpan
    {
        return DB::transaction(function () use ($admin, $laporan, $data): LaporanTersimpan {
            $laporan = LaporanTersimpan::query()
                ->whereKey($laporan->getKey())
                ->where('admin_id', $admin->id)
                ->lockForUpdate()
                ->firstOrFail();
            $dataLama = $this->dataAuditLaporan($laporan);

            $laporan->update([
                'nama' => $data['nama'],
                'filter' => $data['filter'],
                'periode' => $data['periode'],
            ]);

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'UBAH_LAPORAN_ANALITIK',
                entitas: $laporan,
                dataLama: $dataLama,
                dataBaru: $this->dataAuditLaporan($laporan)
            );

            return $laporan;
        });
    }

    public function hapusLaporan(User $admin, LaporanTersimpan $laporan): void
    {
        DB::transaction(function () use ($admin, $laporan): void {
            $laporan = LaporanTersimpan::query()
                ->whereKey($laporan->getKey())
                ->where('admin_id', $admin->id)
                ->lockForUpdate()
                ->firstOrFail();
            $dataLama = $this->dataAuditLaporan($laporan);
            $laporan->delete();

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'HAPUS_LAPORAN_ANALITIK',
                entitas: $laporan,
                dataLama: $dataLama,
                dataBaru: null
            );
        });
    }

    private function pendaftarQuery(CarbonImmutable $dari, CarbonImmutable $sampai): Builder
    {
        return DB::table('users')
            ->whereIn('role', ['Klien', 'Freelancer'])
            ->whereBetween('created_at', [$dari, $sampai]);
    }

    private function verifikasiQuery(CarbonImmutable $dari, CarbonImmutable $sampai): Builder
    {
        return DB::table('pengajuan_verifikasi')
            ->whereNotNull('waktu_tinjau')
            ->whereBetween('waktu_tinjau', [$dari, $sampai]);
    }

    private function lowonganQuery(
        CarbonImmutable $dari,
        CarbonImmutable $sampai,
        ?string $modeLowongan
    ): Builder {
        $query = DB::table('lowongan')
            ->whereNull('deleted_at')
            ->whereBetween('created_at', [$dari, $sampai]);

        if ($modeLowongan !== null) {
            $query->where('mode', $modeLowongan);
        }

        return $query;
    }

    private function lamaranQuery(
        CarbonImmutable $dari,
        CarbonImmutable $sampai,
        ?string $modeLowongan
    ): Builder {
        $query = DB::table('lamaran')
            ->join('lowongan', 'lowongan.id', '=', 'lamaran.lowongan_id')
            ->whereNull('lowongan.deleted_at')
            ->whereBetween('lamaran.created_at', [$dari, $sampai]);

        if ($modeLowongan !== null) {
            $query->where('lowongan.mode', $modeLowongan);
        }

        return $query;
    }

    private function proyekQuery(
        CarbonImmutable $dari,
        CarbonImmutable $sampai,
        ?string $modeLowongan
    ): Builder {
        $query = DB::table('proyek')
            ->whereBetween('proyek.created_at', [$dari, $sampai]);

        if ($modeLowongan !== null) {
            $query->join('lamaran', 'lamaran.id', '=', 'proyek.lamaran_id')
                ->join('lowongan', 'lowongan.id', '=', 'lamaran.lowongan_id')
                ->whereNull('lowongan.deleted_at')
                ->where('lowongan.mode', $modeLowongan);
        }

        return $query;
    }

    /**
     * @return list<array{key:string,label:string,jumlah:int,konversi_dari_sebelumnya:float|null}>
     */
    private function funnelLamaran(
        CarbonImmutable $dari,
        CarbonImmutable $sampai,
        ?string $modeLowongan
    ): array {
        $lamaran = $this->lamaranQuery($dari, $sampai, $modeLowongan);
        $totalLamaran = (clone $lamaran)->count();
        $ditinjau = (clone $lamaran)->whereNotNull('lamaran.waktu_tinjau')->count();
        $diterima = (clone $lamaran)->where('lamaran.status', 'Accepted')->count();

        $proyek = $this->proyekDariCohortQuery($dari, $sampai, $modeLowongan);
        $terbentuk = (clone $proyek)->count('proyek.id');
        $mulaiBerjalan = (clone $proyek)->whereNotNull('proyek.tgl_mulai')->count('proyek.id');
        $selesai = (clone $proyek)->where('proyek.status', 'Selesai')->count('proyek.id');
        $diulas = (clone $proyek)
            ->join('ulasan', 'ulasan.proyek_id', '=', 'proyek.id')
            ->whereNull('ulasan.deleted_at')
            ->distinct()
            ->count('proyek.id');

        $jumlahTahap = [$totalLamaran, $ditinjau, $diterima, $terbentuk, $mulaiBerjalan, $selesai, $diulas];
        $labelTahap = [
            ['lamaran', 'Lamaran masuk'],
            ['ditinjau', 'Lamaran ditinjau'],
            ['diterima', 'Lamaran diterima'],
            ['proyek_terbentuk', 'Proyek terbentuk'],
            ['proyek_mulai_berjalan', 'Proyek mulai berjalan'],
            ['proyek_selesai', 'Proyek selesai'],
            ['proyek_diulas', 'Proyek memiliki ulasan'],
        ];

        $funnel = [];
        $sebelumnya = null;

        foreach ($jumlahTahap as $index => $jumlah) {
            [$key, $label] = $labelTahap[$index];
            $funnel[] = [
                'key' => $key,
                'label' => $label,
                'jumlah' => $jumlah,
                'konversi_dari_sebelumnya' => $sebelumnya === null
                    ? null
                    : ($sebelumnya === 0 ? null : round(($jumlah / $sebelumnya) * 100, 1)),
            ];
            $sebelumnya = $jumlah;
        }

        return $funnel;
    }

    private function proyekDariCohortQuery(
        CarbonImmutable $dari,
        CarbonImmutable $sampai,
        ?string $modeLowongan
    ): Builder {
        $query = DB::table('proyek')
            ->join('lamaran', 'lamaran.id', '=', 'proyek.lamaran_id')
            ->join('lowongan', 'lowongan.id', '=', 'lamaran.lowongan_id')
            ->whereNull('lowongan.deleted_at')
            ->whereBetween('lamaran.created_at', [$dari, $sampai]);

        if ($modeLowongan !== null) {
            $query->where('lowongan.mode', $modeLowongan);
        }

        return $query;
    }

    /**
     * @return array<string,int>
     */
    private function jumlahPerStatus(Builder $query, string $statusColumn): array
    {
        return $query
            ->select($statusColumn)
            ->selectRaw('COUNT(*) AS jumlah')
            ->groupBy($statusColumn)
            ->get()
            ->mapWithKeys(fn (object $row): array => [(string) $row->status => (int) $row->jumlah])
            ->all();
    }

    /**
     * @return array<int,array{tanggal:string,jumlah:int}>
     */
    private function tren(Builder $query, string $tanggalColumn): array
    {
        return $query
            ->selectRaw("DATE({$tanggalColumn}) AS tanggal, COUNT(*) AS jumlah")
            ->groupByRaw("DATE({$tanggalColumn})")
            ->orderBy('tanggal')
            ->get()
            ->map(fn (object $row): array => [
                'tanggal' => (string) $row->tanggal,
                'jumlah' => (int) $row->jumlah,
            ])
            ->all();
    }

    /**
     * @return array{nama:string,filter:array,periode:array}
     */
    private function dataAuditLaporan(LaporanTersimpan $laporan): array
    {
        return [
            'nama' => $laporan->nama,
            'filter' => $laporan->filter,
            'periode' => $laporan->periode,
        ];
    }
}
