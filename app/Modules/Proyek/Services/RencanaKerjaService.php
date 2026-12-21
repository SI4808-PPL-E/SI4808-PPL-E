<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Services;

use App\Models\User;
use App\Modules\Proyek\Enums\StatusTask;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Models\RencanaKerja;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RencanaKerjaService
{
    public const STATUS_DRAF = 'Draf';

    public const STATUS_DIAJUKAN = 'Diajukan';

    public const STATUS_REVISI = 'Revisi';

    public const STATUS_DITERAPKAN = 'Diterapkan';

    public function __construct(private readonly LogAktivitasService $audit) {}

    /** @return array<string, array{nama: string, item: list<array<string, string>>}> */
    public function template(): array
    {
        return [
            'website' => [
                'nama' => 'Website',
                'item' => [
                    ['judul' => 'Ruang lingkup dan acuan disepakati', 'kriteria_penerimaan' => 'Kebutuhan halaman, acuan, dan batas pekerjaan disepakati kedua pihak.', 'panduan_bukti' => 'Ringkasan kebutuhan dan tautan acuan yang dapat dibaca Klien.', 'persen' => '20'],
                    ['judul' => 'Hasil antara dapat ditinjau', 'kriteria_penerimaan' => 'Tampilan atau alur utama dapat digunakan dan diperiksa Klien.', 'panduan_bukti' => 'Tautan pratinjau atau rekaman penggunaan alur utama.', 'persen' => '40'],
                    ['judul' => 'Hasil akhir siap digunakan', 'kriteria_penerimaan' => 'Seluruh hasil dalam ruang lingkup telah diperbaiki dan dapat digunakan.', 'panduan_bukti' => 'Tautan hasil akhir dan catatan penggunaan yang diperlukan.', 'persen' => '40'],
                ],
            ],
            'desain' => [
                'nama' => 'Desain',
                'item' => [
                    ['judul' => 'Arah visual dan kebutuhan disepakati', 'kriteria_penerimaan' => 'Tujuan, acuan, format, dan batas revisi disepakati.', 'panduan_bukti' => 'Ringkasan arah visual dan referensi.', 'persen' => '20'],
                    ['judul' => 'Konsep desain dapat ditinjau', 'kriteria_penerimaan' => 'Konsep utama dapat dinilai terhadap tujuan dan acuan.', 'panduan_bukti' => 'Pratinjau desain dalam format gambar atau tautan yang dapat dibuka.', 'persen' => '40'],
                    ['judul' => 'Berkas desain akhir diserahkan', 'kriteria_penerimaan' => 'Revisi yang disepakati selesai dan berkas akhir sesuai format yang diminta.', 'panduan_bukti' => 'Pratinjau hasil akhir dan berkas dalam format yang disepakati.', 'persen' => '40'],
                ],
            ],
        ];
    }

    /** @param array<string, mixed> $data */
    public function simpanDraf(User $freelancer, Proyek $proyek, array $data): RencanaKerja
    {
        return DB::transaction(function () use ($freelancer, $proyek, $data): RencanaKerja {
            $proyek = $this->kunciProyekBerjalan($proyek);
            $this->pastikanFreelancerPemilik($freelancer, $proyek);

            $rencana = RencanaKerja::query()->where('proyek_id', $proyek->id)->lockForUpdate()->first();

            if ($rencana?->status === self::STATUS_DITERAPKAN) {
                $this->tolak('Rencana yang sudah disetujui tidak dapat ditimpa. Ubah milestone secara terpisah.');
            }

            if ($rencana?->status === self::STATUS_DIAJUKAN) {
                $this->tolak('Usulan sedang ditinjau Klien. Tunggu keputusan sebelum mengubah draf.');
            }

            if ($proyek->milestones()->exists()) {
                $this->tolak('Usulan hanya dapat disusun pada proyek yang belum memiliki milestone.');
            }

            $items = $this->validasiItem($data['item'], (string) $proyek->harga_disepakati);
            $lama = $rencana?->only(['jenis', 'hasil_utama', 'batas_lingkup', 'acuan', 'item']);
            $rencana = RencanaKerja::updateOrCreate(['proyek_id' => $proyek->id], [
                'jenis' => $data['jenis'],
                'hasil_utama' => trim($data['hasil_utama']),
                'batas_lingkup' => $data['batas_lingkup'] ?? null,
                'acuan' => $data['acuan'] ?? null,
                'status' => self::STATUS_DRAF,
                'catatan_revisi' => null,
                'item' => $items,
            ]);
            $this->audit->catat($freelancer->id, 'SIMPAN_DRAF_RENCANA_KERJA', $rencana, $lama, $rencana->only(['jenis', 'hasil_utama', 'batas_lingkup', 'acuan', 'item']));

            return $rencana;
        });
    }

    /**
     * Freelancer mengajukan draf agar ditinjau Klien.
     */
    public function ajukan(User $freelancer, Proyek $proyek, string $versiDraf): RencanaKerja
    {
        return DB::transaction(function () use ($freelancer, $proyek, $versiDraf): RencanaKerja {
            $proyek = $this->kunciProyekBerjalan($proyek);
            $this->pastikanFreelancerPemilik($freelancer, $proyek);

            $rencana = RencanaKerja::query()->where('proyek_id', $proyek->id)->lockForUpdate()->first();

            if ($rencana === null || ! hash_equals($rencana->versiDraf(), $versiDraf)) {
                $this->tolak('Draf tidak tersedia atau sudah berubah. Muat ulang halaman dan tinjau draf terbaru.');
            }

            if ($rencana->status === self::STATUS_DITERAPKAN) {
                return $rencana;
            }

            if (! in_array($rencana->status, [self::STATUS_DRAF, self::STATUS_REVISI], true)) {
                $this->tolak('Usulan ini sudah diajukan dan sedang menunggu keputusan Klien.');
            }

            if ($proyek->milestones()->exists()) {
                $this->tolak('Usulan hanya dapat diajukan pada proyek yang belum memiliki milestone.');
            }

            $this->validasiItem($rencana->item, (string) $proyek->harga_disepakati);

            $statusLama = $rencana->status;
            $rencana->update(['status' => self::STATUS_DIAJUKAN, 'catatan_revisi' => null]);
            $this->audit->catat($freelancer->id, 'AJUKAN_RENCANA_KERJA', $rencana, ['status' => $statusLama], ['status' => self::STATUS_DIAJUKAN]);

            return $rencana;
        });
    }

    /**
     * Klien menyetujui usulan Freelancer dan milestone dibuat dalam transaksi yang sama.
     */
    public function setujui(User $klien, Proyek $proyek, string $versiDraf): RencanaKerja
    {
        return DB::transaction(function () use ($klien, $proyek, $versiDraf): RencanaKerja {
            $proyek = $this->kunciProyekBerjalan($proyek);
            $this->pastikanKlienPemilik($klien, $proyek);

            $rencana = RencanaKerja::query()->where('proyek_id', $proyek->id)->lockForUpdate()->first();

            if ($rencana === null || ! hash_equals($rencana->versiDraf(), $versiDraf)) {
                $this->tolak('Usulan tidak tersedia atau sudah berubah. Muat ulang halaman dan tinjau usulan terbaru.');
            }

            if ($rencana->status === self::STATUS_DITERAPKAN) {
                return $rencana;
            }

            if ($rencana->status !== self::STATUS_DIAJUKAN) {
                $this->tolak('Hanya usulan yang diajukan Freelancer yang dapat disetujui.');
            }

            if ($proyek->milestones()->exists()) {
                $this->tolak('Rencana hanya dapat disetujui pada proyek yang belum memiliki milestone. Ubah rencana atau kelola milestone yang sudah ada.');
            }

            $items = $this->validasiItem($rencana->item, (string) $proyek->harga_disepakati);

            foreach ($items as $item) {
                $proyek->milestones()->create([
                    'judul' => $item['judul'],
                    'bobot_nominal' => $item['bobot_nominal'],
                    'deadline' => $item['deadline'],
                    'kriteria_penerimaan' => $item['kriteria_penerimaan'],
                    'panduan_bukti' => $item['panduan_bukti'],
                    'status' => StatusTask::TODO,
                ]);
            }

            $rencana->update(['status' => self::STATUS_DITERAPKAN, 'diterapkan_pada' => now()]);
            $this->audit->catat($klien->id, 'SETUJUI_RENCANA_KERJA', $rencana, ['status' => self::STATUS_DIAJUKAN], [
                'status' => self::STATUS_DITERAPKAN, 'item' => $items,
            ]);

            return $rencana;
        });
    }

    /**
     * Klien meminta revisi usulan disertai alasan.
     */
    public function mintaRevisi(User $klien, Proyek $proyek, string $alasan): RencanaKerja
    {
        return DB::transaction(function () use ($klien, $proyek, $alasan): RencanaKerja {
            $proyek = $this->kunciProyekBerjalan($proyek);
            $this->pastikanKlienPemilik($klien, $proyek);

            $rencana = RencanaKerja::query()->where('proyek_id', $proyek->id)->lockForUpdate()->first();

            if ($rencana === null || $rencana->status !== self::STATUS_DIAJUKAN) {
                $this->tolak('Hanya usulan yang sedang diajukan yang dapat diminta revisi.');
            }

            $alasan = trim($alasan);
            if ($alasan === '') {
                $this->tolak('Alasan revisi wajib diisi.');
            }

            $rencana->update(['status' => self::STATUS_REVISI, 'catatan_revisi' => $alasan]);
            $this->audit->catat($klien->id, 'MINTA_REVISI_RENCANA_KERJA', $rencana, ['status' => self::STATUS_DIAJUKAN], [
                'status' => self::STATUS_REVISI, 'alasan' => $alasan,
            ]);

            return $rencana;
        });
    }

    private function kunciProyekBerjalan(Proyek $proyek): Proyek
    {
        $proyek = Proyek::query()->whereKey($proyek->id)->lockForUpdate()->firstOrFail();

        if (! $proyek->isBerjalan()) {
            $this->tolak('Rencana kerja hanya dapat disusun saat proyek Berjalan.');
        }

        return $proyek;
    }

    private function pastikanFreelancerPemilik(User $user, Proyek $proyek): void
    {
        if (! $user->isFreelancer() || $user->freelancerProfile?->id !== $proyek->freelancer_profile_id) {
            abort(403);
        }
    }

    private function pastikanKlienPemilik(User $user, Proyek $proyek): void
    {
        if (! $user->isKlien() || $user->klienProfile?->id !== $proyek->klien_profile_id) {
            abort(403);
        }
    }

    /** @return list<array{judul: string, bobot_nominal: string, deadline: string, kriteria_penerimaan: string, panduan_bukti: string}> */
    private function validasiItem(mixed $items, string $harga): array
    {
        if (! is_array($items) || count($items) < 1 || count($items) > 20) {
            $this->tolak('Rencana harus memiliki 1 sampai 20 tahapan.');
        }

        $total = '0.00';
        $hasil = [];
        $tenggatSebelumnya = null;

        foreach (array_values($items) as $index => $item) {
            $nominal = (string) ($item['bobot_nominal'] ?? '');
            if (preg_match('/\A[0-9]{1,13}(?:\.[0-9]{1,2})?\z/', $nominal) !== 1 || bccomp($nominal, '0', 2) <= 0) {
                throw ValidationException::withMessages([
                    "item.{$index}.bobot_nominal" => 'Isi bobot lebih dari nol dengan maksimal dua angka desimal.',
                ]);
            }

            $nominal = bcadd($nominal, '0', 2);
            $tenggat = (string) ($item['deadline'] ?? '');

            if (trim((string) ($item['judul'] ?? '')) === '' || trim((string) ($item['kriteria_penerimaan'] ?? '')) === '' || trim((string) ($item['panduan_bukti'] ?? '')) === '') {
                $this->tolak('Setiap tahap memerlukan hasil, kriteria penerimaan, dan panduan bukti.');
            }

            if (! strtotime($tenggat)) {
                $this->tolak('Setiap tahap memerlukan tenggat yang valid.');
            }

            if ($tenggatSebelumnya !== null && $tenggat < $tenggatSebelumnya) {
                $this->tolak('Tenggat tahapan harus berurutan dari paling awal ke paling akhir.');
            }

            $total = bcadd($total, $nominal, 2);
            $tenggatSebelumnya = $tenggat;
            $hasil[] = [
                'judul' => trim($item['judul']),
                'bobot_nominal' => $nominal,
                'deadline' => $tenggat,
                'kriteria_penerimaan' => trim($item['kriteria_penerimaan']),
                'panduan_bukti' => trim($item['panduan_bukti']),
            ];
        }

        if (bccomp($total, $harga, 2) > 0) {
            throw ValidationException::withMessages([
                'item.'.(count($hasil) - 1).'.bobot_nominal' => 'Total bobot rencana melebihi harga kontrak.',
            ]);
        }

        return $hasil;
    }

    private function tolak(string $pesan): never
    {
        throw ValidationException::withMessages(['rencana' => $pesan]);
    }
}
