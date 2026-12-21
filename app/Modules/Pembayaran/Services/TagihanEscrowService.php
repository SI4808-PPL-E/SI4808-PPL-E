<?php

declare(strict_types=1);

namespace App\Modules\Pembayaran\Services;

use App\Models\User;
use App\Modules\Kendala\Enums\StatusLaporanKendala;
use App\Modules\Kendala\Models\LaporanKendala;
use App\Modules\Konfigurasi\Services\ConfigurationService;
use App\Modules\Pembayaran\Enums\StatusInvoice;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Pembayaran\Models\MutasiDompet;
use App\Modules\Pembayaran\Services\Concerns\MembacaProfilPengguna;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Services\ProyekService;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * PBI-M6-03 (KE-23) — Tagihan dan setoran dana escrow (simulasi).
 * PBI-M6-04 (KE-27) — Pelepasan dana escrow ke dompet Freelancer (UC-24).
 * PBI-M6-05 (KE-28) — Pengembalian dana escrow ke Klien atas keputusan kendala (UC-32),
 * serta pembagian dana Freelancer/Klien (revisi Bagi Dana).
 *
 * Aturan transaksi (docs/modul-6.md, 00-integrasi.md §4):
 * - Setiap operasi uang berada dalam DB::transaction dengan lockForUpdate.
 * - Urutan lock global: proyek -> invoice -> laporan -> milestone -> dompet. Jangan dibalik.
 *   Per jalur: lepasDana proyek -> invoice -> dompet; kembalikanDana (lewat putuskan) proyek ->
 *   invoice -> laporan; bagiDana (lewat putuskan) proyek -> invoice -> laporan -> milestone -> dompet.
 *   Lock laporan dan milestone diambil LaporanKendalaService sebelum method di sini dipanggil.
 * - Nominal dihitung di server dengan bcmath dari harga proyek dan konfigurasi.
 * - Status proyek hanya diubah lewat ProyekService (aktifkan/batalkan/hentikan).
 */
class TagihanEscrowService
{
    use MembacaProfilPengguna;

    private const SKALA_HITUNG = 6;

    /**
     * Kebijakan biaya Klien pada Bagi Dana (ACC PM Galih, 15 Desember 2026). Dicatat di audit.
     */
    public const KEBIJAKAN_BIAYA_KLIEN = 'Biaya layanan Klien atas bagian pekerjaan yang sudah selesai tetap ditahan platform karena layanan sudah diberikan. Biaya layanan Klien atas bagian yang belum dikerjakan dikembalikan bersama sisa harga.';

    public function __construct(
        private readonly ConfigurationService $configurationService,
        private readonly ProyekService $proyekService,
        private readonly LogAktivitasService $logAktivitasService,
        private readonly DompetService $dompetService
    ) {}

    /**
     * Menerbitkan tagihan escrow untuk proyek berstatus Menunggu Pendanaan.
     * Idempoten: pemanggilan ulang untuk proyek yang sama mengembalikan tagihan yang sudah ada.
     * Bila dipanggil di dalam transaksi pemanggil (mis. konfirmasi lamaran M4-04),
     * transaksi luar yang menentukan commit/rollback keseluruhan.
     *
     * @throws ValidationException
     */
    public function terbitkanTagihan(int $proyekId, ?int $aktorId = null): Invoice
    {
        return DB::transaction(function () use ($proyekId, $aktorId): Invoice {
            $proyek = Proyek::query()->whereKey($proyekId)->lockForUpdate()->first();

            if (! $proyek) {
                throw ValidationException::withMessages([
                    'proyek' => 'Proyek untuk tagihan tidak ditemukan.',
                ]);
            }

            $sudahAda = Invoice::query()->where('proyek_id', $proyek->id)->lockForUpdate()->first();

            if ($sudahAda) {
                return $sudahAda;
            }

            if ($proyek->status !== StatusProyek::MENUNGGU_PENDANAAN) {
                throw ValidationException::withMessages([
                    'proyek' => 'Tagihan hanya dapat diterbitkan untuk proyek berstatus Menunggu Pendanaan.',
                ]);
            }

            $nominal = (string) $proyek->harga_disepakati;

            if (bccomp($nominal, '0', 2) <= 0) {
                throw ValidationException::withMessages([
                    'proyek' => 'Nominal proyek harus lebih dari nol.',
                ]);
            }

            $pengaturan = $this->configurationService->bacaBanyak([
                'biaya_layanan_klien_persen',
                'biaya_layanan_freelancer_persen',
                'batas_setoran_escrow_hari',
            ]);

            $persenKlien = bcround((string) $pengaturan['biaya_layanan_klien_persen'], 2);
            $persenFreelancer = bcround((string) $pengaturan['biaya_layanan_freelancer_persen'], 2);
            $biayaKlien = $this->hitungBiaya($nominal, $persenKlien);

            $invoice = Invoice::create([
                'proyek_id' => $proyek->id,
                'nominal_proyek' => $nominal,
                'persen_biaya_klien' => $persenKlien,
                'biaya_klien' => $biayaKlien,
                'persen_biaya_freelancer' => $persenFreelancer,
                'biaya_freelancer' => $this->hitungBiaya($nominal, $persenFreelancer),
                'total' => bcadd($nominal, $biayaKlien, 2),
                'jatuh_tempo' => now()->addDays((int) $pengaturan['batas_setoran_escrow_hari']),
                'status' => StatusInvoice::BELUM_DIBAYAR,
            ]);

            $this->logAktivitasService->catat(
                userId: $aktorId,
                aksi: 'TERBITKAN_TAGIHAN',
                entitas: $invoice,
                dataLama: null,
                dataBaru: $invoice->dataAudit()
            );

            return $invoice;
        });
    }

    /**
     * Adapter untuk usulan kontrak konsumen M4-04 (docs/00-integrasi.md §3):
     * mengembalikan ID invoice.
     *
     * @throws ValidationException
     */
    public function terbitkanUntukProyek(int $proyekId, int $aktorUserId): int
    {
        return (int) $this->terbitkanTagihan($proyekId, $aktorUserId)->getKey();
    }

    /**
     * Setor dana escrow (UC-29). Idempoten: tagihan yang sudah berstatus Dana Ditahan
     * tidak diproses ulang dan dikembalikan dengan sudahDiproses = true.
     *
     * @return array{invoice: Invoice, sudahDiproses: bool}
     *
     * @throws ValidationException|AuthorizationException
     */
    public function setor(User $klien, Invoice $invoice): array
    {
        return DB::transaction(function () use ($klien, $invoice): array {
            [$proyek, $terkunci] = $this->kunci($invoice);
            $this->pastikanKlienPemilik($klien, $proyek);

            if ($terkunci->status === StatusInvoice::DANA_DITAHAN) {
                return ['invoice' => $terkunci, 'sudahDiproses' => true];
            }

            if ($terkunci->status !== StatusInvoice::BELUM_DIBAYAR) {
                throw ValidationException::withMessages([
                    'tagihan' => "Tagihan berstatus {$terkunci->status->value} tidak dapat disetor.",
                ]);
            }

            if ($terkunci->lewatJatuhTempo()) {
                throw ValidationException::withMessages([
                    'tagihan' => 'Batas waktu setoran sudah lewat. Tagihan akan dibatalkan otomatis oleh sistem.',
                ]);
            }

            $dataLama = $terkunci->dataAudit();

            $terkunci->update([
                'status' => StatusInvoice::DANA_DITAHAN,
                'waktu_bayar' => now(),
            ]);

            // Gagal di sini (mis. status proyek tidak valid) me-rollback perubahan invoice di atas.
            $this->proyekService->aktifkan($proyek);

            $this->logAktivitasService->catat(
                userId: $klien->id,
                aksi: 'SETOR_ESCROW',
                entitas: $terkunci,
                dataLama: $dataLama,
                dataBaru: $terkunci->dataAudit()
            );

            return ['invoice' => $terkunci, 'sudahDiproses' => false];
        });
    }

    /**
     * Klien membatalkan tagihan yang belum disetor (UC-28); proyek ikut Dibatalkan.
     *
     * @throws ValidationException|AuthorizationException
     */
    public function batalkanOlehKlien(User $klien, Invoice $invoice): Invoice
    {
        return DB::transaction(function () use ($klien, $invoice): Invoice {
            [$proyek, $terkunci] = $this->kunci($invoice);
            $this->pastikanKlienPemilik($klien, $proyek);

            if ($terkunci->status !== StatusInvoice::BELUM_DIBAYAR) {
                throw ValidationException::withMessages([
                    'tagihan' => $terkunci->status === StatusInvoice::DIBATALKAN
                        ? 'Tagihan sudah dibatalkan.'
                        : 'Tagihan sudah disetor sehingga tidak dapat dibatalkan.',
                ]);
            }

            if ($terkunci->lewatJatuhTempo()) {
                throw ValidationException::withMessages([
                    'tagihan' => 'Batas setoran sudah lewat. Tagihan dibatalkan otomatis oleh sistem.',
                ]);
            }

            $this->batalkan($terkunci, $proyek, 'Tagihan escrow dibatalkan Klien', $klien->id, 'BATALKAN_TAGIHAN');

            return $terkunci;
        });
    }

    /**
     * Revisi M6-03: arsipkan tagihan Dibatalkan (termasuk yang dibatalkan otomatis karena
     * kedaluwarsa). Klien hanya miliknya; Admin semua (otorisasi utama di InvoicePolicy).
     * Alasan wajib untuk kedua peran (divalidasi ArsipkanTagihanRequest) dan dicatat di audit.
     * Arsip hanya mengisi diarsipkan_pada; tidak ada penghapusan data.
     * Idempoten: tagihan yang sudah diarsipkan tidak diproses ulang dan tidak dicatat ulang.
     *
     * @return array{invoice: Invoice, sudahDiproses: bool}
     *
     * @throws ValidationException|AuthorizationException
     */
    public function arsipkan(User $aktor, Invoice $invoice, string $alasan): array
    {
        return DB::transaction(function () use ($aktor, $invoice, $alasan): array {
            [$proyek, $terkunci] = $this->kunci($invoice);

            if (! $aktor->isAdmin()) {
                $this->pastikanKlienPemilik($aktor, $proyek);
            }

            if ($terkunci->diarsipkan_pada !== null) {
                return ['invoice' => $terkunci, 'sudahDiproses' => true];
            }

            if ($terkunci->status !== StatusInvoice::DIBATALKAN) {
                throw ValidationException::withMessages([
                    'tagihan' => "Tagihan berstatus {$terkunci->status->value} tidak dapat diarsipkan. Hanya tagihan Dibatalkan yang dapat diarsipkan.",
                ]);
            }

            if (MutasiDompet::query()->where('invoice_id', $terkunci->id)->exists()) {
                throw ValidationException::withMessages([
                    'tagihan' => 'Tagihan yang memiliki mutasi dompet tidak dapat diarsipkan.',
                ]);
            }

            if (LaporanKendala::query()->where('proyek_id', $proyek->id)->exists()) {
                throw ValidationException::withMessages([
                    'tagihan' => 'Tagihan yang proyeknya memiliki laporan kendala tidak dapat diarsipkan.',
                ]);
            }

            $terkunci->update(['diarsipkan_pada' => now()]);

            $this->logAktivitasService->catat(
                userId: $aktor->id,
                aksi: 'ARSIPKAN_TAGIHAN',
                entitas: $terkunci,
                dataLama: ['status' => $terkunci->status->value, 'diarsipkan_pada' => null],
                dataBaru: [
                    'status' => $terkunci->status->value,
                    'diarsipkan_pada' => $terkunci->diarsipkan_pada->toISOString(),
                    'peran' => $aktor->role->value,
                    'alasan' => $alasan,
                ]
            );

            return ['invoice' => $terkunci, 'sudahDiproses' => false];
        });
    }

    /**
     * Revisi M6-03: Admin memulihkan tagihan yang diarsipkan. Idempoten: tagihan yang
     * tidak sedang diarsipkan tidak diproses dan tidak dicatat.
     *
     * @return array{invoice: Invoice, sudahDiproses: bool}
     *
     * @throws AuthorizationException
     */
    public function pulihkan(User $admin, Invoice $invoice): array
    {
        return DB::transaction(function () use ($admin, $invoice): array {
            if (! $admin->isAdmin()) {
                throw new AuthorizationException('Hanya Admin yang dapat memulihkan tagihan.');
            }

            [, $terkunci] = $this->kunci($invoice);

            if ($terkunci->diarsipkan_pada === null) {
                return ['invoice' => $terkunci, 'sudahDiproses' => true];
            }

            $diarsipkanPada = $terkunci->diarsipkan_pada->toISOString();
            $terkunci->update(['diarsipkan_pada' => null]);

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'PULIHKAN_TAGIHAN',
                entitas: $terkunci,
                dataLama: ['status' => $terkunci->status->value, 'diarsipkan_pada' => $diarsipkanPada],
                dataBaru: ['status' => $terkunci->status->value, 'diarsipkan_pada' => null]
            );

            return ['invoice' => $terkunci, 'sudahDiproses' => false];
        });
    }

    /**
     * Pelepasan dana escrow (UC-24), dipanggil konfirmasi penyelesaian M5-02 (UC-23).
     *
     * Prasyarat: proyek sudah Selesai (ditransisikan pemanggil lewat ProyekService pada
     * transaksi yang sama) dan tagihan berstatus Dana Ditahan. Method ini tidak mengubah
     * status proyek. Dalam satu transaksi: kunci proyek -> invoice -> dompet, ubah tagihan
     * menjadi Dilepas, kredit dompet sebesar nominal_proyek - biaya_freelancer (snapshot),
     * catat mutasi dan audit. Kegagalan apa pun me-rollback seluruhnya (dana tetap Dana Ditahan).
     *
     * Idempoten: tagihan yang sudah Dilepas tidak diproses ulang (sudahDiproses = true).
     * Bila biaya Freelancer 100% (nominal bersih 0), tagihan tetap Dilepas tanpa mutasi.
     *
     * @return array{invoice: Invoice, mutasi: ?MutasiDompet, sudahDiproses: bool}
     *
     * @throws ValidationException
     */
    public function lepasDana(int $proyekId, ?int $aktorId = null): array
    {
        return DB::transaction(function () use ($proyekId, $aktorId): array {
            $proyek = Proyek::query()->whereKey($proyekId)->lockForUpdate()->first();

            if (! $proyek) {
                throw ValidationException::withMessages([
                    'proyek' => 'Proyek untuk pelepasan dana tidak ditemukan.',
                ]);
            }

            $invoice = Invoice::query()->where('proyek_id', $proyek->id)->lockForUpdate()->first();

            if (! $invoice) {
                throw ValidationException::withMessages([
                    'tagihan' => 'Proyek ini belum memiliki tagihan escrow.',
                ]);
            }

            if ($invoice->status === StatusInvoice::DILEPAS) {
                return [
                    'invoice' => $invoice,
                    'mutasi' => MutasiDompet::query()->where('invoice_id', $invoice->id)->first(),
                    'sudahDiproses' => true,
                ];
            }

            if ($invoice->status !== StatusInvoice::DANA_DITAHAN) {
                throw ValidationException::withMessages([
                    'tagihan' => "Dana tagihan berstatus {$invoice->status->value} tidak dapat dilepas.",
                ]);
            }

            if ($proyek->status !== StatusProyek::SELESAI) {
                throw ValidationException::withMessages([
                    'proyek' => 'Dana hanya dapat dilepas setelah proyek dikonfirmasi Selesai oleh Klien.',
                ]);
            }

            $nominalBersih = bcsub((string) $invoice->nominal_proyek, (string) $invoice->biaya_freelancer, 2);
            $dataLama = $invoice->dataAudit();

            $invoice->update([
                'status' => StatusInvoice::DILEPAS,
                'waktu_lepas' => now(),
            ]);

            $mutasi = bccomp($nominalBersih, '0', 2) > 0
                ? $this->dompetService->kredit(
                    $proyek->freelancer_profile_id,
                    $nominalBersih,
                    "Pelepasan dana escrow proyek #{$proyek->id} (tagihan #{$invoice->id})",
                    $invoice->id,
                    $aktorId
                )
                : null;

            $this->logAktivitasService->catat(
                userId: $aktorId,
                aksi: 'LEPAS_DANA_ESCROW',
                entitas: $invoice,
                dataLama: $dataLama,
                dataBaru: $invoice->dataAudit() + [
                    'nominal_bersih' => $nominalBersih,
                    'mutasi_id' => $mutasi?->id,
                ]
            );

            return ['invoice' => $invoice, 'mutasi' => $mutasi, 'sudahDiproses' => false];
        });
    }

    /**
     * Pengembalian dana escrow ke Klien (UC-32 Opsi A), dipanggil LaporanKendalaService (PBI-M6-05).
     *
     * Prasyarat: proyek sudah Dihentikan (ditransisikan pemanggil lewat ProyekService pada
     * transaksi yang sama) dan tagihan berstatus Dana Ditahan. Method ini tidak mengubah
     * status proyek. Kunci proyek -> invoice, ubah tagihan menjadi Dikembalikan dan isi
     * waktu_kembali, lalu catat audit. Refund ke Klien bersifat simulasi: tidak ada mutasi dompet.
     *
     * Idempoten: tagihan yang sudah Dikembalikan tidak diproses ulang (sudahDiproses = true).
     * Tagihan Dilepas, Belum Dibayar, atau Dibatalkan ditolak dengan ValidationException
     * sehingga transaksi pemanggil di-rollback.
     *
     * @return array{invoice: Invoice, sudahDiproses: bool}
     *
     * @throws ValidationException
     */
    public function kembalikanDana(int $proyekId, ?int $aktorId = null): array
    {
        return DB::transaction(function () use ($proyekId, $aktorId): array {
            $proyek = Proyek::query()->whereKey($proyekId)->lockForUpdate()->first();

            if (! $proyek) {
                throw ValidationException::withMessages([
                    'proyek' => 'Proyek untuk pengembalian dana tidak ditemukan.',
                ]);
            }

            $invoice = Invoice::query()->where('proyek_id', $proyek->id)->lockForUpdate()->first();

            if (! $invoice) {
                throw ValidationException::withMessages([
                    'tagihan' => 'Proyek ini belum memiliki tagihan escrow.',
                ]);
            }

            if ($invoice->status === StatusInvoice::DIKEMBALIKAN) {
                return ['invoice' => $invoice, 'sudahDiproses' => true];
            }

            if ($invoice->status !== StatusInvoice::DANA_DITAHAN) {
                throw ValidationException::withMessages([
                    'tagihan' => "Dana tagihan berstatus {$invoice->status->value} tidak dapat dikembalikan.",
                ]);
            }

            if ($proyek->status !== StatusProyek::DIHENTIKAN) {
                throw ValidationException::withMessages([
                    'proyek' => 'Dana hanya dapat dikembalikan setelah proyek dihentikan.',
                ]);
            }

            $dataLama = $invoice->dataAudit();

            $invoice->update([
                'status' => StatusInvoice::DIKEMBALIKAN,
                'waktu_kembali' => now(),
            ]);

            $this->logAktivitasService->catat(
                userId: $aktorId,
                aksi: 'KEMBALIKAN_DANA_ESCROW',
                entitas: $invoice,
                dataLama: $dataLama,
                dataBaru: $invoice->dataAudit()
            );

            return ['invoice' => $invoice, 'sudahDiproses' => false];
        });
    }

    /**
     * Rumus tunggal pembagian dana (revisi KE-28, ACC PM Galih 15 Desember 2026), dipakai
     * pratinjau dan eksekusi. Persen biaya memakai snapshot invoice.
     * - porsi_freelancer = jumlah bobot milestone Done (kotor).
     * - biaya_freelancer = hitungBiaya(porsi, persen_biaya_freelancer), dipotong seperti pelepasan dana.
     * - biaya_klien_ditahan = hitungBiaya(porsi, persen_biaya_klien), ditahan platform (lihat KEBIJAKAN_BIAYA_KLIEN).
     * - porsi_klien (refund) = total - porsi - biaya_klien_ditahan.
     * Diterima Freelancer + biaya Freelancer + biaya Klien ditahan + refund = total.
     *
     * @return array{porsi_freelancer: string, biaya_freelancer: string, diterima_freelancer: string, biaya_klien_ditahan: string, porsi_klien: string}
     */
    public function rincianBagiDana(Invoice $invoice, string $porsiFreelancer): array
    {
        $porsi = bcadd($porsiFreelancer, '0', 2);
        $biayaFreelancer = $this->hitungBiaya($porsi, (string) $invoice->persen_biaya_freelancer);
        $biayaKlien = $this->hitungBiaya($porsi, (string) $invoice->persen_biaya_klien);

        return [
            'porsi_freelancer' => $porsi,
            'biaya_freelancer' => $biayaFreelancer,
            'diterima_freelancer' => bcsub($porsi, $biayaFreelancer, 2),
            'biaya_klien_ditahan' => $biayaKlien,
            'porsi_klien' => bcsub(bcsub((string) $invoice->total, $porsi, 2), $biayaKlien, 2),
        ];
    }

    /**
     * Pembagian dana escrow (revisi KE-28), dipanggil LaporanKendalaService untuk keputusan Bagi Dana.
     *
     * Prasyarat: proyek sudah Dihentikan (ditransisikan pemanggil lewat ProyekService pada
     * transaksi yang sama), tagihan Dana Ditahan, dan 0 < porsi Freelancer < nominal proyek.
     * Kunci proyek -> invoice -> dompet. Tagihan menjadi Dibagi dengan waktu_kembali (refund
     * Klien bersifat simulasi), dompet Freelancer dikredit porsi bersih, biaya Klien atas porsi
     * Freelancer ditahan platform (tidak ikut direfund), lalu audit dicatat.
     * Tagihan selain Dana Ditahan (termasuk yang sudah Dibagi) ditolak sehingga tidak ada mutasi dobel.
     *
     * @return array{invoice: Invoice, mutasi: ?MutasiDompet, rincian: array{porsi_freelancer: string, biaya_freelancer: string, diterima_freelancer: string, biaya_klien_ditahan: string, porsi_klien: string}}
     *
     * @throws ValidationException
     */
    public function bagiDana(int $proyekId, string $porsiFreelancer, ?int $aktorId = null): array
    {
        return DB::transaction(function () use ($proyekId, $porsiFreelancer, $aktorId): array {
            $proyek = Proyek::query()->whereKey($proyekId)->lockForUpdate()->firstOrFail();
            $invoice = Invoice::query()->where('proyek_id', $proyek->id)->lockForUpdate()->first();

            if ($invoice?->status !== StatusInvoice::DANA_DITAHAN) {
                throw ValidationException::withMessages([
                    'tagihan' => 'Dana hanya dapat dibagi bila tagihan proyek berstatus Dana Ditahan.',
                ]);
            }

            if ($proyek->status !== StatusProyek::DIHENTIKAN) {
                throw ValidationException::withMessages([
                    'proyek' => 'Dana hanya dapat dibagi setelah proyek dihentikan.',
                ]);
            }

            $rincian = $this->rincianBagiDana($invoice, $porsiFreelancer);

            if (bccomp($rincian['porsi_freelancer'], '0', 2) <= 0
                || bccomp($rincian['porsi_freelancer'], (string) $invoice->nominal_proyek, 2) >= 0) {
                throw ValidationException::withMessages([
                    'tagihan' => 'Porsi Freelancer harus lebih dari nol dan kurang dari nominal proyek.',
                ]);
            }

            $dataLama = $invoice->dataAudit();

            $invoice->update([
                'status' => StatusInvoice::DIBAGI,
                'waktu_kembali' => now(),
            ]);

            $mutasi = bccomp($rincian['diterima_freelancer'], '0', 2) > 0
                ? $this->dompetService->kredit(
                    $proyek->freelancer_profile_id,
                    $rincian['diterima_freelancer'],
                    "Bagi dana kendala proyek #{$proyek->id} (tagihan #{$invoice->id})",
                    $invoice->id,
                    $aktorId
                )
                : null;

            $this->logAktivitasService->catat(
                userId: $aktorId,
                aksi: 'BAGI_DANA_ESCROW',
                entitas: $invoice,
                dataLama: $dataLama,
                dataBaru: $invoice->dataAudit() + [
                    'bagi_dana' => $rincian,
                    'kebijakan_biaya_klien' => self::KEBIJAKAN_BIAYA_KLIEN,
                    'mutasi_id' => $mutasi?->id,
                ]
            );

            return ['invoice' => $invoice, 'mutasi' => $mutasi, 'rincian' => $rincian];
        });
    }

    /**
     * Dipanggil scheduler: membatalkan tagihan Belum Dibayar yang lewat jatuh tempo (UC-29 6a).
     * Setiap tagihan diproses dalam transaksi sendiri agar satu kegagalan tidak menahan yang lain.
     */
    public function batalkanKedaluwarsa(): int
    {
        $jumlah = 0;

        Invoice::query()
            ->where('status', StatusInvoice::BELUM_DIBAYAR)
            ->where('jatuh_tempo', '<', now())
            ->select(['id', 'proyek_id'])
            ->chunkById(100, function (Collection $batch) use (&$jumlah): void {
                foreach ($batch as $invoice) {
                    try {
                        if ($this->batalkanSatuKedaluwarsa($invoice)) {
                            $jumlah++;
                        }
                    } catch (ValidationException $e) {
                        report($e);
                    }
                }
            });

        return $jumlah;
    }

    /**
     * Tagihan milik pengguna: Klien lewat klien_profile_id, Freelancer lewat freelancer_profile_id.
     */
    /**
     * Tagihan Dibatalkan yang masih boleh diarsipkan (tanpa mutasi dompet dan kendala).
     */
    public function dapatDiarsipkan(Invoice $invoice): bool
    {
        return $invoice->status === StatusInvoice::DIBATALKAN
            && $invoice->diarsipkan_pada === null
            && ! MutasiDompet::query()->where('invoice_id', $invoice->id)->exists()
            && ! LaporanKendala::query()->where('proyek_id', $invoice->proyek_id)->exists();
    }

    public function daftarUntuk(User $user, int $perPage = 10, ?StatusInvoice $status = null): LengthAwarePaginator
    {
        [$kolom, $profileId] = match (true) {
            $user->isKlien() => ['klien_profile_id', $this->idProfilKlien($user)],
            $user->isFreelancer() => ['freelancer_profile_id', $this->idProfilFreelancer($user)],
            default => [null, null],
        };

        return $this->queryDenganRelasi()
            ->when($status, fn ($query) => $query->where('status', $status))
            ->whereHas('proyek', function ($query) use ($kolom, $profileId): void {
                if ($kolom === null || $profileId === null) {
                    $query->whereRaw('1 = 0');

                    return;
                }

                $query->where($kolom, $profileId);
            })
            // Revisi M6-03: arsip hanya menyembunyikan dari daftar Klien.
            ->when($user->isKlien(), fn ($query) => $query->whereNull('diarsipkan_pada'))
            ->latest('id')
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * Daftar default Admin tanpa tagihan diarsipkan; $diarsipkan = true hanya yang diarsipkan.
     */
    public function daftarAdmin(?StatusInvoice $status = null, bool $diarsipkan = false, int $perPage = 15): LengthAwarePaginator
    {
        return $this->queryDenganRelasi()
            ->when($status, fn ($query) => $query->where('status', $status))
            ->when(
                $diarsipkan,
                fn ($query) => $query->whereNotNull('diarsipkan_pada'),
                fn ($query) => $query->whereNull('diarsipkan_pada')
            )
            ->latest('id')
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * Ringkasan pemantauan escrow Admin: jumlah dan total nominal per status.
     *
     * @return list<array{status: string, jumlah: int, total: string}>
     */
    public function ringkasanEscrow(): array
    {
        $baris = Invoice::query()
            ->select('status')
            ->selectRaw('COUNT(*) AS jumlah, SUM(total) AS total')
            ->groupBy('status')
            ->toBase()
            ->get()
            ->keyBy('status');

        return array_map(function (StatusInvoice $status) use ($baris): array {
            $data = $baris->get($status->value);

            return [
                'status' => $status->value,
                'jumlah' => (int) ($data->jumlah ?? 0),
                'total' => bcadd((string) ($data->total ?? '0'), '0', 2),
            ];
        }, StatusInvoice::cases());
    }

    public function adalahKlienPemilik(User $user, Invoice $invoice): bool
    {
        $klienProfileId = $this->idProfilKlien($user);

        return $klienProfileId !== null && $invoice->proyek?->klien_profile_id === $klienProfileId;
    }

    public function adalahFreelancerProyek(User $user, Invoice $invoice): bool
    {
        $freelancerProfileId = $this->idProfilFreelancer($user);

        return $freelancerProfileId !== null && $invoice->proyek?->freelancer_profile_id === $freelancerProfileId;
    }

    /**
     * Proyek tagihan punya laporan kendala yang masih menunggu keputusan Admin (read-only,
     * untuk progres escrow di rincian tagihan).
     */
    public function adaKendalaAktif(Invoice $invoice): bool
    {
        return LaporanKendala::query()
            ->where('proyek_id', $invoice->proyek_id)
            ->whereIn('status', StatusLaporanKendala::aktif())
            ->exists();
    }

    private function batalkanSatuKedaluwarsa(Invoice $invoice): bool
    {
        return DB::transaction(function () use ($invoice): bool {
            [$proyek, $terkunci] = $this->kunci($invoice);

            // Cek ulang setelah lock: bisa saja sudah disetor/dibatalkan oleh request lain.
            if ($terkunci->status !== StatusInvoice::BELUM_DIBAYAR || ! $terkunci->lewatJatuhTempo()) {
                return false;
            }

            $this->batalkan(
                $terkunci,
                $proyek,
                'Batas waktu setoran escrow terlewati',
                null,
                'BATALKAN_TAGIHAN_OTOMATIS'
            );

            return true;
        });
    }

    private function batalkan(Invoice $invoice, Proyek $proyek, string $alasan, ?int $aktorId, string $aksi): void
    {
        $dataLama = $invoice->dataAudit();

        $invoice->update([
            'status' => StatusInvoice::DIBATALKAN,
            'waktu_batal' => now(),
        ]);

        // Proyek yang sudah Dibatalkan tidak perlu ditransisikan lagi; status lain
        // ditangani ProyekService (transisi tidak sah -> ValidationException -> rollback).
        if ($proyek->status !== StatusProyek::DIBATALKAN) {
            $this->proyekService->batalkan($proyek, $alasan);
        }

        // Bebaskan lowongan: lamaran yang sudah dikonfirmasi ditutup agar lowongan
        // dapat menerima kandidat lain setelah proyeknya dibatalkan.
        if ($proyek->lamaran_id !== null) {
            DB::table('lamaran')
                ->where('id', $proyek->lamaran_id)
                ->where('status', 'Accepted')
                ->update(['status' => 'Ditutup', 'updated_at' => now()]);
        }

        $this->logAktivitasService->catat(
            userId: $aktorId,
            aksi: $aksi,
            entitas: $invoice,
            dataLama: $dataLama,
            dataBaru: $invoice->dataAudit() + ['alasan' => $alasan]
        );
    }

    /**
     * Mengunci proyek lalu invoice (urutan lock bersama 00-integrasi §4).
     *
     * @return array{0: Proyek, 1: Invoice}
     */
    private function kunci(Invoice $invoice): array
    {
        $proyek = Proyek::query()->whereKey($invoice->proyek_id)->lockForUpdate()->firstOrFail();
        $terkunci = Invoice::query()->whereKey($invoice->getKey())->lockForUpdate()->firstOrFail();

        return [$proyek, $terkunci];
    }

    /**
     * Pertahanan berlapis di samping Policy: operasi uang hanya untuk Klien pemilik proyek.
     *
     * @throws AuthorizationException
     */
    private function pastikanKlienPemilik(User $klien, Proyek $proyek): void
    {
        if (! $klien->isKlien() || $klien->klienProfile?->id !== $proyek->klien_profile_id) {
            throw new AuthorizationException('Hanya Klien pemilik proyek yang dapat memproses tagihan ini.');
        }
    }

    /**
     * Biaya layanan = nominal x persen / 100, dibulatkan 2 desimal (bcmath, tanpa float).
     * Publik agar fixture/seeder memakai rumus yang sama dengan penerbitan tagihan.
     */
    public function hitungBiaya(string $nominal, string $persen): string
    {
        $hasil = bcdiv(bcmul($nominal, $persen, self::SKALA_HITUNG), '100', self::SKALA_HITUNG);

        return bcround($hasil, 2);
    }

    /**
     * @return Builder<Invoice>
     */
    private function queryDenganRelasi(): Builder
    {
        return Invoice::query()->with([
            'proyek:id,klien_profile_id,freelancer_profile_id,status',
            'proyek.klienProfile:id,user_id,nama_organisasi',
            'proyek.klienProfile.user:id,name',
            'proyek.freelancerProfile:id,user_id',
            'proyek.freelancerProfile.user:id,name',
        ]);
    }
}
