<?php

declare(strict_types=1);

namespace App\Modules\Pembayaran\Services;

use App\Models\User;
use App\Modules\Pembayaran\Enums\TipeMutasi;
use App\Modules\Pembayaran\Models\Dompet;
use App\Modules\Pembayaran\Models\MutasiDompet;
use App\Modules\Pembayaran\Services\Concerns\MembacaProfilPengguna;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * PBI-M6-04 (KE-27) — Dompet virtual Freelancer (UC-30) dan kredit hasil pelepasan dana (UC-24).
 *
 * Aturan transaksi (docs/modul-6.md, 00-integrasi.md §4):
 * - Setiap perubahan saldo berada dalam DB::transaction dengan lockForUpdate pada baris dompet.
 *   Dompet adalah lock terakhir pada urutan proyek -> invoice -> dompet.
 * - Aritmetika memakai bcmath skala 2; saldo tidak pernah negatif.
 * - Setiap perubahan saldo mencatat baris mutasi_dompet (saldo_sesudah) dan log_aktivitas.
 * - Dompet dibuat lazy (saldo 0) bila belum ada; modul lain tidak perlu diubah.
 */
class DompetService
{
    use MembacaProfilPengguna;

    private const POLA_NOMINAL = '/^\d{1,13}(?:\.\d{1,2})?$/D';

    public function __construct(
        private readonly LogAktivitasService $logAktivitasService
    ) {}

    /**
     * Mengambil dompet Freelancer, membuatnya dengan saldo 0 bila belum ada.
     * Aman terhadap pembuatan bersamaan karena freelancer_profile_id unik (firstOrCreate memakai savepoint).
     */
    public function dompetUntuk(int $freelancerProfileId): Dompet
    {
        return Dompet::query()->firstOrCreate(
            ['freelancer_profile_id' => $freelancerProfileId],
            ['saldo' => '0.00']
        );
    }

    /**
     * Menambah saldo dompet Freelancer dan mencatat mutasi kredit.
     * Dipanggil TagihanEscrowService::lepasDana() setelah proyek dan invoice terkunci;
     * transaksi pemanggil yang menentukan commit/rollback keseluruhan.
     *
     * @throws ValidationException
     */
    public function kredit(
        int $freelancerProfileId,
        string $nominal,
        string $keterangan,
        ?int $invoiceId = null,
        ?int $aktorId = null
    ): MutasiDompet {
        $nominal = $this->pastikanNominalValid($nominal);

        return DB::transaction(function () use ($freelancerProfileId, $nominal, $keterangan, $invoiceId, $aktorId): MutasiDompet {
            $dompet = $this->kunciDompet($freelancerProfileId);

            return $this->catatMutasi(
                $dompet,
                TipeMutasi::KREDIT,
                $nominal,
                $keterangan,
                $invoiceId,
                $aktorId
            );
        });
    }

    /**
     * Tarik saldo (simulasi) oleh Freelancer (UC-30). Menolak nominal tidak valid
     * atau melebihi saldo (4a); saldo tidak berubah bila ditolak.
     *
     * @throws ValidationException|AuthorizationException
     */
    public function tarikSaldo(User $freelancer, string $nominal, string $rekeningTujuan): MutasiDompet
    {
        $freelancerProfileId = $this->idProfilFreelancer($freelancer);

        if ($freelancerProfileId === null) {
            throw new AuthorizationException('Hanya Freelancer yang dapat menarik saldo.');
        }

        $nominal = $this->pastikanNominalValid($nominal);

        return DB::transaction(function () use ($freelancer, $freelancerProfileId, $nominal, $rekeningTujuan): MutasiDompet {
            $dompet = $this->kunciDompet($freelancerProfileId);
            $saldo = (string) $dompet->saldo;

            if (bccomp($nominal, $saldo, 2) > 0) {
                throw ValidationException::withMessages([
                    'nominal' => 'Nominal penarikan melebihi saldo dompet (Rp '.$this->formatRupiah($saldo).').',
                ]);
            }

            return $this->catatMutasi(
                $dompet,
                TipeMutasi::DEBIT,
                $nominal,
                'Tarik saldo (simulasi) ke rekening '.$this->samarkanRekening($rekeningTujuan),
                null,
                $freelancer->id
            );
        });
    }

    /**
     * Ringkasan satu dompet: saldo, total dana masuk (kredit), dan total ditarik (debit).
     *
     * @return array{saldo: string, total_masuk: string, total_keluar: string}
     */
    public function ringkasan(Dompet $dompet): array
    {
        $total = MutasiDompet::query()
            ->where('dompet_id', $dompet->id)
            ->select('tipe')
            ->selectRaw('SUM(nominal) AS total')
            ->groupBy('tipe')
            ->toBase()
            ->pluck('total', 'tipe');

        return [
            'saldo' => (string) $dompet->saldo,
            'total_masuk' => bcadd((string) ($total[TipeMutasi::KREDIT->value] ?? '0'), '0', 2),
            'total_keluar' => bcadd((string) ($total[TipeMutasi::DEBIT->value] ?? '0'), '0', 2),
        ];
    }

    /**
     * Riwayat mutasi satu dompet, terbaru lebih dulu, sebagai payload allowlist.
     * Dipakai halaman Freelancer dan Admin.
     */
    public function riwayatMutasi(Dompet $dompet, int $perPage = 10): LengthAwarePaginator
    {
        return MutasiDompet::query()
            ->where('dompet_id', $dompet->id)
            ->with('invoice:id,proyek_id,status')
            ->latest('id')
            ->paginate($perPage)
            ->withQueryString()
            ->through(fn (MutasiDompet $mutasi): array => [
                'id' => $mutasi->id,
                'tipe' => $mutasi->tipe->value,
                'nominal' => $mutasi->nominal,
                'saldo_sesudah' => $mutasi->saldo_sesudah,
                'keterangan' => $mutasi->keterangan,
                'invoice_id' => $mutasi->invoice_id,
                'proyek_id' => $mutasi->invoice?->proyek_id,
                // Revisi KE-28: membedakan kredit Bagi Dana dari pelepasan dana biasa.
                'status_tagihan' => $mutasi->invoice?->status?->value,
                'waktu' => $mutasi->created_at?->toISOString(),
            ]);
    }

    /**
     * Daftar seluruh dompet untuk pemantauan Admin, beserta nama Freelancer (tanpa N+1).
     */
    public function daftarAdmin(int $perPage = 15): LengthAwarePaginator
    {
        return Dompet::query()
            ->with([
                'freelancerProfile:id,user_id',
                'freelancerProfile.user:id,name,email',
            ])
            ->withCount('mutasi')
            ->latest('id')
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * Ringkasan pemantauan Admin: jumlah dompet, total saldo beredar, total dana dilepas
     * ke dompet, dan total ditarik, dengan jumlah transaksinya.
     *
     * @return array{jumlah_dompet: int, total_saldo: string, total_dilepas: string, jumlah_pelepasan: int, total_ditarik: string, jumlah_penarikan: int}
     */
    public function ringkasanAdmin(): array
    {
        $dompet = Dompet::query()
            ->selectRaw('COUNT(*) AS jumlah, SUM(saldo) AS total')
            ->toBase()
            ->first();

        $mutasi = MutasiDompet::query()
            ->select('tipe')
            ->selectRaw('COUNT(*) AS jumlah, SUM(nominal) AS total')
            ->groupBy('tipe')
            ->toBase()
            ->get()
            ->keyBy('tipe');

        $kredit = $mutasi->get(TipeMutasi::KREDIT->value);
        $debit = $mutasi->get(TipeMutasi::DEBIT->value);

        return [
            'jumlah_dompet' => (int) ($dompet->jumlah ?? 0),
            'total_saldo' => bcadd((string) ($dompet->total ?? '0'), '0', 2),
            'total_dilepas' => bcadd((string) ($kredit->total ?? '0'), '0', 2),
            'jumlah_pelepasan' => (int) ($kredit->jumlah ?? 0),
            'total_ditarik' => bcadd((string) ($debit->total ?? '0'), '0', 2),
            'jumlah_penarikan' => (int) ($debit->jumlah ?? 0),
        ];
    }

    /**
     * Memastikan dompet ada lalu menguncinya untuk perubahan saldo.
     */
    private function kunciDompet(int $freelancerProfileId): Dompet
    {
        $dompet = $this->dompetUntuk($freelancerProfileId);

        return Dompet::query()->whereKey($dompet->getKey())->lockForUpdate()->firstOrFail();
    }

    /**
     * Menyimpan saldo baru, baris mutasi, dan audit dalam transaksi yang sedang berjalan.
     * Saldo baru dan aksi audit ditentukan oleh tipe mutasi; kecukupan saldo diperiksa pemanggil.
     */
    private function catatMutasi(
        Dompet $dompet,
        TipeMutasi $tipe,
        string $nominal,
        string $keterangan,
        ?int $invoiceId,
        ?int $aktorId
    ): MutasiDompet {
        $saldoLama = (string) $dompet->saldo;
        [$saldoBaru, $aksi] = match ($tipe) {
            TipeMutasi::KREDIT => [bcadd($saldoLama, $nominal, 2), 'KREDIT_DOMPET'],
            TipeMutasi::DEBIT => [bcsub($saldoLama, $nominal, 2), 'TARIK_SALDO'],
        };

        $dompet->update(['saldo' => $saldoBaru]);

        $mutasi = $dompet->mutasi()->create([
            'invoice_id' => $invoiceId,
            'tipe' => $tipe,
            'nominal' => $nominal,
            'saldo_sesudah' => $saldoBaru,
            'keterangan' => $keterangan,
        ]);

        $this->logAktivitasService->catat(
            userId: $aktorId,
            aksi: $aksi,
            entitas: $dompet,
            dataLama: ['saldo' => $saldoLama],
            dataBaru: [
                'saldo' => $saldoBaru,
                'mutasi_id' => $mutasi->id,
                'tipe' => $tipe->value,
                'nominal' => $nominal,
                'invoice_id' => $invoiceId,
            ]
        );

        return $mutasi;
    }

    /**
     * Pertahanan berlapis di samping Form Request: nominal desimal positif, maksimal 2 angka di belakang koma.
     *
     * @throws ValidationException
     */
    private function pastikanNominalValid(string $nominal): string
    {
        $nominal = trim($nominal);

        if (! preg_match(self::POLA_NOMINAL, $nominal) || bccomp($nominal, '0', 2) <= 0) {
            throw ValidationException::withMessages([
                'nominal' => 'Nominal harus berupa angka lebih dari nol dengan maksimal 2 angka desimal.',
            ]);
        }

        return bcadd($nominal, '0', 2);
    }

    /**
     * Rekening tujuan hanya disimpan 4 digit terakhir di keterangan mutasi.
     */
    private function samarkanRekening(string $rekening): string
    {
        $digit = preg_replace('/\D/', '', $rekening) ?? '';

        return '****'.substr($digit, -4);
    }

    /**
     * Format Rupiah untuk pesan validasi tanpa konversi ke float (mis. 1234567.50 -> 1.234.567,50).
     */
    private function formatRupiah(string $nominal): string
    {
        [$bulat, $desimal] = explode('.', bcadd($nominal, '0', 2));

        return ltrim(strrev(chunk_split(strrev($bulat), 3, '.')), '.').','.$desimal;
    }
}
