<?php

declare(strict_types=1);

namespace App\Modules\Kendala\Services;

use App\Models\User;
use App\Modules\Kendala\Enums\KategoriKendala;
use App\Modules\Kendala\Enums\KeputusanKendala;
use App\Modules\Kendala\Enums\StatusLaporanKendala;
use App\Modules\Kendala\Models\LaporanKendala;
use App\Modules\Pembayaran\Enums\StatusInvoice;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Pembayaran\Services\TagihanEscrowService;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Enums\StatusTask;
use App\Modules\Proyek\Models\DiskusiProyek;
use App\Modules\Proyek\Models\Milestone;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Models\Submission;
use App\Modules\Proyek\Services\ProyekService;
use App\Modules\Shared\Models\LogAktivitas;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * PBI-M6-05 (KE-28) — Laporan kendala (UC-31) dan penanganan oleh Admin (UC-32).
 *
 * Aturan transaksi (docs/modul-6.md, 00-integrasi.md §4):
 * - Setiap perubahan laporan berada dalam DB::transaction dengan lockForUpdate.
 * - Urutan lock: proyek -> invoice -> laporan (-> milestone -> dompet pada Bagi Dana), sama dengan
 *   alur escrow. Milestone dikunci hitungBagiDana() sebelum bagiDana() mengunci dompet. Jalur M5
 *   (MilestoneService, SubmissionService) juga mengunci proyek lebih dulu, sehingga tidak ada urutan terbalik.
 * - Status proyek hanya diubah lewat ProyekService, status tagihan lewat TagihanEscrowService.
 * - Keputusan hanya dapat diambil sekali (laporan Selesai tidak diproses ulang).
 * - Tidak ada notifikasi: perubahan status terlihat di halaman laporan.
 * - Admin membaca bukti kerja dan diskusi proyek laporan secara read-only (kontrak UC-32);
 *   model M5 hanya dibaca dari service ini, file/policy M5 tidak diubah.
 */
class LaporanKendalaService
{
    /**
     * Panjang minimal tanggapan keputusan Admin (UC-32 4a). Dipakai juga oleh Form Request.
     */
    public const MIN_PANJANG_TANGGAPAN = 10;

    /**
     * Label peristiwa timeline per aksi log_aktivitas.
     */
    private const LABEL_PERISTIWA = [
        'TERBITKAN_TAGIHAN' => 'Tagihan terbit',
        'SETOR_ESCROW' => 'Dana disetor ke escrow',
        'BATALKAN_TAGIHAN' => 'Tagihan dibatalkan Klien',
        'BATALKAN_TAGIHAN_OTOMATIS' => 'Tagihan dibatalkan otomatis',
        'LEPAS_DANA_ESCROW' => 'Dana dilepas ke Freelancer',
        'KEMBALIKAN_DANA_ESCROW' => 'Dana dikembalikan ke Klien',
        'TRANSISI_STATUS_PROYEK' => 'Status proyek berubah',
        'BUAT_LAPORAN_KENDALA' => 'Kendala dilaporkan',
        'PROSES_LAPORAN_KENDALA' => 'Laporan mulai diproses',
        'PUTUSKAN_LAPORAN_KENDALA' => 'Laporan diputuskan',
        'BAGI_DANA_ESCROW' => 'Dana dibagi ke Freelancer dan Klien',
    ];

    public function __construct(
        private readonly ProyekService $proyekService,
        private readonly TagihanEscrowService $tagihanEscrowService,
        private readonly LogAktivitasService $logAktivitasService
    ) {}

    /**
     * Klien pemilik melaporkan kendala pada proyek Berjalan (UC-31).
     * Satu proyek hanya boleh memiliki satu laporan aktif (Dilaporkan/Diproses).
     *
     * @throws AuthorizationException|ValidationException
     */
    public function buat(User $klien, int $proyekId, KategoriKendala $kategori, string $deskripsi): LaporanKendala
    {
        $deskripsi = trim($deskripsi);

        if ($deskripsi === '') {
            throw ValidationException::withMessages([
                'deskripsi' => 'Deskripsi kendala wajib diisi.',
            ]);
        }

        return DB::transaction(function () use ($klien, $proyekId, $kategori, $deskripsi): LaporanKendala {
            $proyek = Proyek::query()->whereKey($proyekId)->lockForUpdate()->first();

            if (! $proyek) {
                throw ValidationException::withMessages([
                    'proyek_id' => 'Proyek yang dilaporkan tidak ditemukan.',
                ]);
            }

            if (! $klien->isKlien() || $klien->klienProfile?->id !== $proyek->klien_profile_id) {
                throw new AuthorizationException('Hanya Klien pemilik proyek yang dapat melaporkan kendala.');
            }

            if ($proyek->status !== StatusProyek::BERJALAN) {
                throw ValidationException::withMessages([
                    'proyek_id' => 'Kendala hanya dapat dilaporkan pada proyek berstatus Berjalan.',
                ]);
            }

            if ($this->adaLaporanAktif($proyek->id)) {
                throw ValidationException::withMessages([
                    'proyek_id' => 'Proyek ini masih memiliki laporan kendala yang belum diputuskan Admin.',
                ]);
            }

            $laporan = LaporanKendala::create([
                'proyek_id' => $proyek->id,
                'pelapor_id' => $klien->id,
                'kategori' => $kategori,
                'deskripsi' => $deskripsi,
                'status' => StatusLaporanKendala::DILAPORKAN,
            ]);

            $this->logAktivitasService->catat(
                userId: $klien->id,
                aksi: 'BUAT_LAPORAN_KENDALA',
                entitas: $laporan,
                dataLama: null,
                dataBaru: $this->dataAudit($laporan)
            );

            return $laporan;
        });
    }

    /**
     * Admin mulai meninjau laporan: Dilaporkan -> Diproses.
     * Idempoten: laporan yang sudah Diproses dikembalikan dengan sudahDiproses = true.
     *
     * @return array{laporan: LaporanKendala, sudahDiproses: bool}
     *
     * @throws AuthorizationException|ValidationException
     */
    public function proses(User $admin, LaporanKendala $laporan): array
    {
        $this->pastikanAdmin($admin);

        return DB::transaction(function () use ($admin, $laporan): array {
            Proyek::query()->whereKey($laporan->proyek_id)->lockForUpdate()->firstOrFail();
            $terkunci = $this->kunciLaporan($laporan);

            if ($terkunci->status === StatusLaporanKendala::DIPROSES) {
                return ['laporan' => $terkunci, 'sudahDiproses' => true];
            }

            if ($terkunci->status === StatusLaporanKendala::SELESAI) {
                throw ValidationException::withMessages([
                    'laporan' => 'Laporan sudah diputuskan sehingga tidak dapat diproses ulang.',
                ]);
            }

            $dataLama = $this->dataAudit($terkunci);
            $terkunci->update(['status' => StatusLaporanKendala::DIPROSES]);

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'PROSES_LAPORAN_KENDALA',
                entitas: $terkunci,
                dataLama: $dataLama,
                dataBaru: $this->dataAudit($terkunci)
            );

            return ['laporan' => $terkunci, 'sudahDiproses' => false];
        });
    }

    /**
     * Admin memutuskan laporan yang sedang Diproses (UC-32). Tanggapan wajib.
     *
     * - Kembalikan Dana: proyek Berjalan -> Dihentikan (ProyekService), tagihan
     *   Dana Ditahan -> Dikembalikan (TagihanEscrowService), dalam satu transaksi.
     * - Lanjutkan Proyek: proyek dan tagihan tidak berubah.
     * - Bagi Dana (revisi): porsi Freelancer = jumlah bobot milestone Done (M5, read-only),
     *   harus > 0 dan < nominal proyek. Proyek Berjalan -> Dihentikan (ProyekService), tagihan
     *   Dana Ditahan -> Dibagi dan dompet Freelancer dikredit (TagihanEscrowService), rincian
     *   pembagian disimpan di laporan. Biaya Klien atas porsi Freelancer ditahan platform
     *   (TagihanEscrowService::KEBIJAKAN_BIAYA_KLIEN). Urutan lock: proyek -> invoice -> laporan -> milestone -> dompet.
     *
     * Kegagalan apa pun me-rollback seluruh perubahan. Laporan Selesai tidak dapat diputuskan ulang.
     *
     * @throws AuthorizationException|ValidationException
     */
    public function putuskan(
        User $admin,
        LaporanKendala $laporan,
        KeputusanKendala $keputusan,
        string $tanggapan
    ): LaporanKendala {
        $this->pastikanAdmin($admin);

        $tanggapan = trim($tanggapan);

        if (mb_strlen($tanggapan) < self::MIN_PANJANG_TANGGAPAN) {
            throw ValidationException::withMessages([
                'tanggapan_admin' => 'Tanggapan keputusan wajib diisi minimal '.self::MIN_PANJANG_TANGGAPAN.' karakter.',
            ]);
        }

        return DB::transaction(function () use ($admin, $laporan, $keputusan, $tanggapan): LaporanKendala {
            $proyek = Proyek::query()->whereKey($laporan->proyek_id)->lockForUpdate()->firstOrFail();
            $invoice = Invoice::query()->where('proyek_id', $proyek->id)->lockForUpdate()->first();
            $terkunci = $this->kunciLaporan($laporan);

            if ($terkunci->status === StatusLaporanKendala::SELESAI) {
                throw ValidationException::withMessages([
                    'laporan' => 'Laporan sudah diputuskan. Keputusan tidak dapat diproses dua kali.',
                ]);
            }

            if ($terkunci->status !== StatusLaporanKendala::DIPROSES) {
                throw ValidationException::withMessages([
                    'laporan' => 'Proses laporan terlebih dahulu sebelum memberi keputusan.',
                ]);
            }

            if ($proyek->status !== StatusProyek::BERJALAN) {
                throw ValidationException::withMessages([
                    'laporan' => "Proyek berstatus {$proyek->status->value}; keputusan hanya dapat diambil untuk proyek Berjalan.",
                ]);
            }

            if ($keputusan === KeputusanKendala::KEMBALIKAN_DANA) {
                if ($invoice?->status !== StatusInvoice::DANA_DITAHAN) {
                    throw ValidationException::withMessages([
                        'keputusan' => 'Dana hanya dapat dikembalikan bila tagihan proyek berstatus Dana Ditahan.',
                    ]);
                }

                $this->proyekService->hentikan($proyek);
                $this->tagihanEscrowService->kembalikanDana($proyek->id, $admin->id);
            }

            $rincianBagi = [];

            if ($keputusan === KeputusanKendala::BAGI_DANA) {
                if ($invoice?->status !== StatusInvoice::DANA_DITAHAN) {
                    throw ValidationException::withMessages([
                        'keputusan' => 'Dana hanya dapat dibagi bila tagihan proyek berstatus Dana Ditahan.',
                    ]);
                }

                $pratinjau = $this->hitungBagiDana($proyek, $invoice, kunci: true);

                if ($pratinjau['alasan_tolak'] !== null) {
                    throw ValidationException::withMessages(['keputusan' => $pratinjau['alasan_tolak']]);
                }

                $this->proyekService->hentikan($proyek);
                $rincian = $this->tagihanEscrowService
                    ->bagiDana($proyek->id, $pratinjau['porsi_freelancer'], $admin->id)['rincian'];

                $rincianBagi = [
                    'bagi_porsi_freelancer' => $rincian['porsi_freelancer'],
                    'bagi_biaya_freelancer' => $rincian['biaya_freelancer'],
                    'bagi_biaya_klien' => $rincian['biaya_klien_ditahan'],
                    'bagi_porsi_klien' => $rincian['porsi_klien'],
                    'bagi_milestone' => $pratinjau['milestone'],
                ];
            }

            $dataLama = $this->dataAudit($terkunci);

            $terkunci->update([
                'status' => StatusLaporanKendala::SELESAI,
                'keputusan' => $keputusan,
                'tanggapan_admin' => $tanggapan,
                ...$rincianBagi,
            ]);

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'PUTUSKAN_LAPORAN_KENDALA',
                entitas: $terkunci,
                dataLama: $dataLama,
                dataBaru: $this->dataAudit($terkunci) + ($rincianBagi !== []
                    ? ['kebijakan_biaya_klien' => TagihanEscrowService::KEBIJAKAN_BIAYA_KLIEN]
                    : [])
            );

            return $terkunci;
        });
    }

    /**
     * Laporan yang terlihat oleh Klien (proyek miliknya) atau Freelancer (proyek yang dikerjakannya).
     */
    public function daftarUntuk(User $user, int $perPage = 10): LengthAwarePaginator
    {
        [$kolom, $profileId] = match (true) {
            $user->isKlien() => ['klien_profile_id', $user->klienProfile?->id],
            $user->isFreelancer() => ['freelancer_profile_id', $user->freelancerProfile?->id],
            default => [null, null],
        };

        return $this->queryDenganRelasi()
            ->whereHas('proyek', function (Builder $query) use ($kolom, $profileId): void {
                if ($kolom === null || $profileId === null) {
                    $query->whereRaw('1 = 0');

                    return;
                }

                $query->where($kolom, $profileId);
            })
            ->latest('id')
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * Antrean kasus Admin: Dilaporkan paling atas, lalu Diproses, lalu Selesai;
     * di dalam status yang sama, laporan terlama lebih dulu (FIFO).
     */
    public function daftarAdmin(?StatusLaporanKendala $status = null, int $perPage = 15): LengthAwarePaginator
    {
        return $this->queryDenganRelasi()
            ->when($status, fn (Builder $query) => $query->where('status', $status))
            ->orderByRaw(
                'CASE status WHEN ? THEN 0 WHEN ? THEN 1 ELSE 2 END',
                [StatusLaporanKendala::DILAPORKAN->value, StatusLaporanKendala::DIPROSES->value]
            )
            ->orderBy('created_at')
            ->orderBy('id')
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * Jumlah laporan per status untuk ringkasan antrean Admin.
     *
     * @return list<array{status: string, jumlah: int}>
     */
    public function ringkasanStatus(): array
    {
        $jumlah = LaporanKendala::query()
            ->select('status')
            ->selectRaw('COUNT(*) AS jumlah')
            ->groupBy('status')
            ->toBase()
            ->pluck('jumlah', 'status');

        return array_map(fn (StatusLaporanKendala $status): array => [
            'status' => $status->value,
            'jumlah' => (int) ($jumlah[$status->value] ?? 0),
        ], StatusLaporanKendala::cases());
    }

    /**
     * Proyek Berjalan milik Klien yang belum memiliki laporan aktif (pilihan formulir lapor).
     *
     * @return list<array{id: int, freelancer: string, harga: string}>
     */
    public function proyekDapatDilaporkan(User $klien): array
    {
        $klienProfileId = $klien->isKlien() ? $klien->klienProfile?->id : null;

        if ($klienProfileId === null) {
            return [];
        }

        return Proyek::query()
            ->with('freelancerProfile.user:id,name')
            ->where('klien_profile_id', $klienProfileId)
            ->where('status', StatusProyek::BERJALAN)
            ->whereNotIn('id', LaporanKendala::query()
                ->select('proyek_id')
                ->whereIn('status', StatusLaporanKendala::aktif()))
            ->orderBy('id')
            ->get()
            ->map(fn (Proyek $proyek): array => [
                'id' => $proyek->id,
                'freelancer' => $proyek->freelancerProfile?->user?->name ?? 'Freelancer',
                'harga' => (string) $proyek->harga_disepakati,
            ])
            ->all();
    }

    /**
     * Rincian tinjauan kasus untuk Admin, read-only (kontrak UC-32, ACC PM 13 Desember 2026).
     *
     * Akses terbatas pada proyek laporan ini dan berlaku untuk laporan Dilaporkan, Diproses,
     * dan Selesai. Data dibaca apa adanya saat ini (tanpa snapshot, tanpa memulihkan data
     * terhapus). Model M5 hanya dibaca di sini; berkas bukti tidak pernah dikirim sebagai
     * file_path atau URL storage, hanya nama unduhan aman dan rute unduh Admin.
     *
     * @return array{
     *     proyek: array{id: int, status: ?string, harga: string, tgl_mulai: ?string, klien: string, freelancer: string},
     *     tagihan: ?array{id: int, status: string, total: string, waktu_bayar: ?string, waktu_lepas: ?string, waktu_kembali: ?string},
     *     milestone: array{per_status: list<array{status: string, jumlah: int}>, daftar: list<array<string, mixed>>},
     *     diskusi: list<array<string, mixed>>
     * }
     */
    public function rincianTinjauan(LaporanKendala $laporan): array
    {
        $proyek = Proyek::query()
            ->with([
                'klienProfile:id,user_id,nama_organisasi',
                'klienProfile.user:id,name',
                'freelancerProfile:id,user_id',
                'freelancerProfile.user:id,name',
            ])
            ->findOrFail($laporan->proyek_id);

        $invoice = Invoice::query()->where('proyek_id', $proyek->id)->first();

        $milestones = Milestone::query()
            ->where('proyek_id', $proyek->id)
            ->with(['submissions' => fn (HasMany $query) => $query->latest('id')])
            ->orderBy('id')
            ->get();

        return [
            'proyek' => [
                'id' => $proyek->id,
                'status' => $proyek->status?->value,
                'harga' => (string) $proyek->harga_disepakati,
                'tgl_mulai' => $proyek->tgl_mulai?->toISOString(),
                'klien' => $proyek->klienProfile?->nama_organisasi ?? $proyek->klienProfile?->user?->name ?? 'Klien',
                'freelancer' => $proyek->freelancerProfile?->user?->name ?? 'Freelancer',
            ],
            'tagihan' => $invoice ? [
                'id' => $invoice->id,
                'status' => $invoice->status->value,
                'total' => (string) $invoice->total,
                'waktu_bayar' => $invoice->waktu_bayar?->toISOString(),
                'waktu_lepas' => $invoice->waktu_lepas?->toISOString(),
                'waktu_kembali' => $invoice->waktu_kembali?->toISOString(),
            ] : null,
            'milestone' => [
                'per_status' => array_map(fn (StatusTask $status): array => [
                    'status' => $status->value,
                    'jumlah' => $milestones->where('status', $status)->count(),
                ], StatusTask::cases()),
                'daftar' => $milestones->values()->map(fn (Milestone $milestone, int $indeks): array => [
                    'urutan' => $indeks + 1,
                    'judul' => $milestone->judul,
                    'status' => $milestone->status?->value,
                    'jumlah_bukti' => $milestone->submissions->count(),
                    'bukti' => $milestone->submissions
                        ->map(fn (Submission $bukti): array => $this->serialisasiBukti($laporan, $bukti))
                        ->all(),
                ])->all(),
            ],
            'diskusi' => $this->diskusiKasus($proyek->id),
        ];
    }

    /**
     * Pratinjau Bagi Dana untuk Admin sebelum konfirmasi. Null bila keputusan belum dapat
     * diambil (laporan bukan Diproses, proyek bukan Berjalan, atau tagihan bukan Dana Ditahan).
     *
     * @return array<string, mixed>|null
     */
    public function pratinjauBagiDana(LaporanKendala $laporan): ?array
    {
        if ($laporan->status !== StatusLaporanKendala::DIPROSES) {
            return null;
        }

        $proyek = Proyek::query()->find($laporan->proyek_id);
        $invoice = Invoice::query()->where('proyek_id', $laporan->proyek_id)->first();

        if ($proyek?->status !== StatusProyek::BERJALAN || $invoice?->status !== StatusInvoice::DANA_DITAHAN) {
            return null;
        }

        return $this->hitungBagiDana($proyek, $invoice);
    }

    /**
     * Rincian Bagi Dana yang tersimpan pada laporan (snapshot saat keputusan), atau null.
     *
     * Total = porsi Freelancer + biaya Klien ditahan + refund Klien (sama dengan total tagihan).
     *
     * @return array{porsi_freelancer: string, biaya_freelancer: string, diterima_freelancer: string, biaya_klien_ditahan: string, porsi_klien: string, total: string, milestone: list<array{id: int, judul: string, bobot_nominal: string}>}|null
     */
    public function serialisasiBagiDana(LaporanKendala $laporan): ?array
    {
        if ($laporan->keputusan !== KeputusanKendala::BAGI_DANA) {
            return null;
        }

        return [
            'porsi_freelancer' => (string) $laporan->bagi_porsi_freelancer,
            'biaya_freelancer' => (string) $laporan->bagi_biaya_freelancer,
            'diterima_freelancer' => bcsub((string) $laporan->bagi_porsi_freelancer, (string) $laporan->bagi_biaya_freelancer, 2),
            'biaya_klien_ditahan' => (string) $laporan->bagi_biaya_klien,
            'porsi_klien' => (string) $laporan->bagi_porsi_klien,
            'total' => bcadd(
                bcadd((string) $laporan->bagi_porsi_freelancer, (string) $laporan->bagi_biaya_klien, 2),
                (string) $laporan->bagi_porsi_klien,
                2
            ),
            'milestone' => $laporan->bagi_milestone ?? [],
        ];
    }

    /**
     * Rincian Bagi Dana untuk halaman tagihan, beserta ID laporan sumber keputusannya.
     *
     * @return array<string, mixed>|null
     */
    public function bagiDanaUntukProyek(int $proyekId): ?array
    {
        $laporan = LaporanKendala::query()
            ->where('proyek_id', $proyekId)
            ->where('keputusan', KeputusanKendala::BAGI_DANA)
            ->latest('id')
            ->first();

        return $laporan ? ['laporan_id' => $laporan->id, ...$this->serialisasiBagiDana($laporan)] : null;
    }

    /**
     * Menghitung Bagi Dana dari milestone Done (model M5 hanya dibaca). Saat eksekusi ($kunci),
     * seluruh milestone proyek dikunci agar status Done tidak berubah di tengah keputusan.
     *
     * @return array{porsi_freelancer: string, biaya_freelancer: string, diterima_freelancer: string, biaya_klien_ditahan: string, porsi_klien: string, total: string, milestone: list<array{id: int, judul: string, bobot_nominal: string}>, alasan_tolak: ?string}
     */
    private function hitungBagiDana(Proyek $proyek, Invoice $invoice, bool $kunci = false): array
    {
        $done = Milestone::query()
            ->where('proyek_id', $proyek->id)
            ->when($kunci, fn (Builder $query) => $query->lockForUpdate())
            ->orderBy('id')
            ->get()
            ->filter(fn (Milestone $milestone): bool => $milestone->isDone())
            ->values();

        $porsi = $done->reduce(
            fn (string $jumlah, Milestone $milestone): string => bcadd($jumlah, (string) $milestone->bobot_nominal, 2),
            '0.00'
        );

        $alasanTolak = match (true) {
            bccomp($porsi, '0', 2) <= 0 => 'Belum ada milestone berstatus Done sehingga tidak ada porsi untuk Freelancer. Gunakan keputusan Kembalikan Dana.',
            bccomp($porsi, (string) $invoice->nominal_proyek, 2) >= 0 => 'Milestone Done sudah mencakup seluruh nilai proyek. Gunakan keputusan Lanjutkan Proyek.',
            default => null,
        };

        return [
            ...$this->tagihanEscrowService->rincianBagiDana($invoice, $porsi),
            'total' => (string) $invoice->total,
            'milestone' => $done->map(fn (Milestone $milestone): array => [
                'id' => $milestone->id,
                'judul' => $milestone->judul,
                'bobot_nominal' => (string) $milestone->bobot_nominal,
            ])->all(),
            'alasan_tolak' => $alasanTolak,
        ];
    }

    /**
     * Bukti kerja yang termasuk kasus: dicari lewat rantai laporan -> proyek -> milestone -> submission.
     * Bukti dari proyek lain menghasilkan null (dipetakan ke 404 oleh controller).
     */
    public function buktiKasus(LaporanKendala $laporan, int $buktiId): ?Submission
    {
        return Submission::query()
            ->whereKey($buktiId)
            ->whereHas('milestone', fn (Builder $query) => $query->where('proyek_id', $laporan->proyek_id))
            ->first();
    }

    /**
     * Nama berkas unduhan yang aman (tanpa nama asli maupun jalur penyimpanan).
     */
    public function namaUnduhanBukti(Submission $bukti): ?string
    {
        if ($bukti->file_path === null) {
            return null;
        }

        $ekstensi = preg_replace('/[^a-z0-9]/', '', strtolower(pathinfo($bukti->file_path, PATHINFO_EXTENSION)));

        return 'bukti-kerja-'.$bukti->id.($ekstensi !== '' ? '.'.$ekstensi : '');
    }

    /**
     * Field terpilih bukti kerja. file_path tidak dikirim; tautan hanya bila skemanya HTTP(S)
     * dan tidak pernah di-fetch oleh server.
     *
     * @return array{id: int, catatan_freelancer: ?string, umpan_balik_klien: ?string, tautan: ?string, dikirim_pada: ?string, nama_unduhan: ?string, unduh_url: ?string}
     */
    private function serialisasiBukti(LaporanKendala $laporan, Submission $bukti): array
    {
        $namaUnduhan = $this->namaUnduhanBukti($bukti);
        $skema = is_string($bukti->tautan) ? strtolower((string) parse_url($bukti->tautan, PHP_URL_SCHEME)) : '';

        return [
            'id' => $bukti->id,
            'catatan_freelancer' => $bukti->catatan_freelancer,
            'umpan_balik_klien' => $bukti->umpan_balik_klien,
            'tautan' => in_array($skema, ['http', 'https'], true) ? $bukti->tautan : null,
            'dikirim_pada' => $bukti->created_at?->toISOString(),
            'nama_unduhan' => $namaUnduhan,
            'unduh_url' => $namaUnduhan !== null
                ? route('admin.kendala.bukti.unduh', ['laporan' => $laporan->id, 'bukti' => $bukti->id])
                : null,
        ];
    }

    /**
     * Diskusi proyek berulir (satu tingkat balasan), read-only untuk Admin.
     * Pesan terhapus hanya dikirim sebagai penanda tanpa isi agar utas tetap utuh.
     *
     * @return list<array<string, mixed>>
     */
    private function diskusiKasus(int $proyekId): array
    {
        return DiskusiProyek::query()
            ->withTrashed()
            ->where('proyek_id', $proyekId)
            ->whereNull('parent_id')
            ->with([
                'user:id,name',
                'replies' => fn (HasMany $query) => $query
                    ->withTrashed()
                    ->with('user:id,name')
                    ->orderBy('created_at')
                    ->orderBy('id'),
            ])
            ->orderBy('created_at')
            ->orderBy('id')
            ->get()
            ->map(fn (DiskusiProyek $pesan): array => [
                ...$this->serialisasiPesan($pesan),
                'balasan' => $pesan->replies
                    ->map(fn (DiskusiProyek $balasan): array => $this->serialisasiPesan($balasan))
                    ->all(),
            ])
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function serialisasiPesan(DiskusiProyek $pesan): array
    {
        $dasar = [
            'id' => $pesan->id,
            'user' => $pesan->user?->name ?? 'Pengguna',
            'created_at' => $pesan->created_at?->toISOString(),
        ];

        if ($pesan->trashed()) {
            return [...$dasar, 'is_deleted' => true];
        }

        return [...$dasar, 'is_deleted' => false, 'pesan' => $pesan->pesan, 'diubah' => $pesan->isDiubah()];
    }

    /**
     * Timeline transaksi kasus, dibaca read-only dari log_aktivitas: peristiwa tagihan,
     * proyek, dan seluruh laporan kendala pada proyek yang sama, berurutan menurut waktu.
     * Isi data_lama/data_baru tidak dikirim; hanya status (dan keputusan) yang dipetakan.
     *
     * @return list<array{id: int, waktu: ?string, peristiwa: string, entitas: string, status_lama: ?string, status_baru: ?string, keputusan: ?string, pelaku: string}>
     */
    public function timeline(LaporanKendala $laporan): array
    {
        $proyekId = $laporan->proyek_id;
        $invoiceId = Invoice::query()->where('proyek_id', $proyekId)->value('id');
        $laporanIds = LaporanKendala::query()->where('proyek_id', $proyekId)->pluck('id');

        return LogAktivitas::query()
            ->with('user:id,name')
            ->where(function (Builder $query) use ($proyekId, $invoiceId, $laporanIds): void {
                $query->where(fn (Builder $q) => $q
                    ->where('entitas_tipe', Proyek::class)
                    ->where('entitas_id', $proyekId))
                    ->orWhere(fn (Builder $q) => $q
                        ->where('entitas_tipe', LaporanKendala::class)
                        ->whereIn('entitas_id', $laporanIds));

                if ($invoiceId !== null) {
                    $query->orWhere(fn (Builder $q) => $q
                        ->where('entitas_tipe', Invoice::class)
                        ->where('entitas_id', $invoiceId));
                }
            })
            ->orderBy('created_at')
            ->orderBy('id')
            ->get()
            ->map(fn (LogAktivitas $log): array => [
                'id' => $log->id,
                'waktu' => $log->created_at?->toISOString(),
                'peristiwa' => self::LABEL_PERISTIWA[$log->aksi] ?? $log->aksi,
                'entitas' => match ($log->entitas_tipe) {
                    Proyek::class => 'Proyek',
                    Invoice::class => 'Tagihan',
                    default => 'Laporan Kendala',
                },
                'status_lama' => $this->nilaiString($log->data_lama, 'status'),
                'status_baru' => $this->nilaiString($log->data_baru, 'status'),
                'keputusan' => $log->aksi === 'PUTUSKAN_LAPORAN_KENDALA'
                    ? $this->nilaiString($log->data_baru, 'keputusan')
                    : null,
                'pelaku' => $log->user?->name ?? 'Sistem',
            ])
            ->all();
    }

    /**
     * Pengguna adalah Klien yang membuat laporan.
     */
    public function adalahPelapor(User $user, LaporanKendala $laporan): bool
    {
        return $user->isKlien() && $user->id === $laporan->pelapor_id;
    }

    /**
     * Pengguna adalah Freelancer yang mengerjakan proyek yang dilaporkan.
     */
    public function adalahFreelancerProyek(User $user, LaporanKendala $laporan): bool
    {
        $freelancerProfileId = $user->isFreelancer() ? $user->freelancerProfile?->id : null;

        return $freelancerProfileId !== null && $laporan->proyek?->freelancer_profile_id === $freelancerProfileId;
    }

    private function adaLaporanAktif(int $proyekId): bool
    {
        return LaporanKendala::query()
            ->where('proyek_id', $proyekId)
            ->whereIn('status', StatusLaporanKendala::aktif())
            ->exists();
    }

    private function kunciLaporan(LaporanKendala $laporan): LaporanKendala
    {
        return LaporanKendala::query()->whereKey($laporan->getKey())->lockForUpdate()->firstOrFail();
    }

    /**
     * Pertahanan berlapis di samping Policy: keputusan laporan hanya oleh Admin.
     *
     * @throws AuthorizationException
     */
    private function pastikanAdmin(User $admin): void
    {
        if (! $admin->isAdmin()) {
            throw new AuthorizationException('Hanya Admin yang dapat menangani laporan kendala.');
        }
    }

    /**
     * @return Builder<LaporanKendala>
     */
    private function queryDenganRelasi(): Builder
    {
        return LaporanKendala::query()->with([
            'pelapor:id,name',
            'proyek:id,klien_profile_id,freelancer_profile_id,status',
            'proyek.klienProfile:id,user_id,nama_organisasi',
            'proyek.klienProfile.user:id,name',
            'proyek.freelancerProfile:id,user_id',
            'proyek.freelancerProfile.user:id,name',
        ]);
    }

    /**
     * @param  array<string, mixed>|null  $data
     */
    private function nilaiString(?array $data, string $kunci): ?string
    {
        $nilai = $data[$kunci] ?? null;

        return is_string($nilai) ? $nilai : null;
    }

    /**
     * @return array<string, mixed>
     */
    private function dataAudit(LaporanKendala $laporan): array
    {
        return [
            'proyek_id' => $laporan->proyek_id,
            'pelapor_id' => $laporan->pelapor_id,
            'kategori' => $laporan->kategori?->value,
            'deskripsi' => $laporan->deskripsi,
            'status' => $laporan->status?->value,
            'keputusan' => $laporan->keputusan?->value,
            'tanggapan_admin' => $laporan->tanggapan_admin,
            'bagi_porsi_freelancer' => $laporan->bagi_porsi_freelancer,
            'bagi_biaya_freelancer' => $laporan->bagi_biaya_freelancer,
            'bagi_biaya_klien' => $laporan->bagi_biaya_klien,
            'bagi_porsi_klien' => $laporan->bagi_porsi_klien,
            'bagi_milestone' => $laporan->bagi_milestone,
        ];
    }
}
