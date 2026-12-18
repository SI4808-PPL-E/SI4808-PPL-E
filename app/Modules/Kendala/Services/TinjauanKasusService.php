<?php

declare(strict_types=1);

namespace App\Modules\Kendala\Services;

use App\Modules\Kendala\Models\LaporanKendala;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Proyek\Enums\StatusTask;
use App\Modules\Proyek\Models\DiskusiProyek;
use App\Modules\Proyek\Models\Milestone;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Models\Submission;
use App\Modules\Shared\Models\LogAktivitas;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * PBI-M6-05 (KE-28) — Data tinjauan kasus untuk Admin (UC-32), seluruhnya read-only.
 *
 * Dipanggil lewat LaporanKendalaService. Tidak ada transaksi, lock, maupun perubahan data di sini;
 * model M5 hanya dibaca (kontrak UC-32), file/policy M5 tidak diubah.
 */
class TinjauanKasusService
{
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
     * @param  array<string, mixed>|null  $data
     */
    private function nilaiString(?array $data, string $kunci): ?string
    {
        $nilai = $data[$kunci] ?? null;

        return is_string($nilai) ? $nilai : null;
    }
}
