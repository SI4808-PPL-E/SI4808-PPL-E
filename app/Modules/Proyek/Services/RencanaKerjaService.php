<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Services;

use App\Models\User;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Models\RencanaKerja;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RencanaKerjaService
{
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
    public function simpanDraf(User $klien, Proyek $proyek, array $data): RencanaKerja
    {
        return DB::transaction(function () use ($klien, $proyek, $data): RencanaKerja {
            $proyek = $this->kunciDanOtorisasi($klien, $proyek);
            $rencana = RencanaKerja::query()->where('proyek_id', $proyek->id)->lockForUpdate()->first();

            if ($rencana?->status === 'Diterapkan') {
                $this->tolak('Rencana yang sudah diterapkan tidak dapat ditimpa. Ubah milestone secara terpisah.');
            }

            $items = $this->validasiItem($data['item'], (string) $proyek->harga_disepakati);
            $lama = $rencana?->only(['jenis', 'hasil_utama', 'batas_lingkup', 'acuan', 'item']);
            $rencana = RencanaKerja::updateOrCreate(['proyek_id' => $proyek->id], [
                'jenis' => $data['jenis'],
                'hasil_utama' => trim($data['hasil_utama']),
                'batas_lingkup' => $data['batas_lingkup'] ?? null,
                'acuan' => $data['acuan'] ?? null,
                'status' => 'Draf',
                'item' => $items,
            ]);
            $this->audit->catat($klien->id, 'SIMPAN_DRAF_RENCANA_KERJA', $rencana, $lama, $rencana->only(['jenis', 'hasil_utama', 'batas_lingkup', 'acuan', 'item']));

            return $rencana;
        });
    }

    public function terapkan(User $klien, Proyek $proyek, string $versiDraf): RencanaKerja
    {
        return DB::transaction(function () use ($klien, $proyek, $versiDraf): RencanaKerja {
            $proyek = $this->kunciDanOtorisasi($klien, $proyek);
            $rencana = RencanaKerja::query()->where('proyek_id', $proyek->id)->lockForUpdate()->first();

            if ($rencana === null || ! hash_equals($rencana->versiDraf(), $versiDraf)) {
                $this->tolak('Draf tidak tersedia atau sudah berubah. Muat ulang halaman dan tinjau draf terbaru.');
            }

            if ($rencana->status === 'Diterapkan') {
                return $rencana;
            }

            if ($proyek->milestones()->exists()) {
                $this->tolak('Rencana hanya dapat diterapkan pada proyek yang belum memiliki milestone. Ubah rencana atau kelola milestone yang sudah ada.');
            }

            $items = $this->validasiItem($rencana->item, (string) $proyek->harga_disepakati);

            foreach ($items as $item) {
                $proyek->milestones()->create([
                    'judul' => $item['judul'],
                    'bobot_nominal' => $item['bobot_nominal'],
                    'deadline' => $item['deadline'],
                    'kriteria_penerimaan' => $item['kriteria_penerimaan'],
                    'panduan_bukti' => $item['panduan_bukti'],
                    'status' => 'To-Do',
                ]);
            }

            $rencana->update(['status' => 'Diterapkan', 'diterapkan_pada' => now()]);
            $this->audit->catat($klien->id, 'TERAPKAN_RENCANA_KERJA', $rencana, ['status' => 'Draf'], [
                'status' => 'Diterapkan', 'item' => $items,
            ]);

            return $rencana;
        });
    }

    private function kunciDanOtorisasi(User $klien, Proyek $proyek): Proyek
    {
        $proyek = Proyek::query()->whereKey($proyek->id)->lockForUpdate()->firstOrFail();

        if (! $klien->isKlien() || $klien->klienProfile?->id !== $proyek->klien_profile_id) {
            abort(403);
        }

        if (! $proyek->isBerjalan()) {
            $this->tolak('Rencana kerja hanya dapat disusun saat proyek Berjalan.');
        }

        return $proyek;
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
