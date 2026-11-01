<?php

declare(strict_types=1);

namespace App\Modules\Lowongan\Services;

use App\Modules\Lowongan\Enums\StatusLowongan;
use App\Modules\Lowongan\Models\KategoriKeahlian;
use App\Modules\Lowongan\Models\Lowongan;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class LowonganService
{
    public function __construct(
        protected LogAktivitasService $logAktivitasService
    ) {}

    /**
     * Mengambil daftar seluruh kategori keahlian aktif untuk dropdown form.
     *
     * @return Collection<int, KategoriKeahlian>
     */
    public function getKategoriAktif(): Collection
    {
        return KategoriKeahlian::aktif()->orderBy('nama')->get();
    }

    /**
     * Membuat lowongan baru sebagai Draf atau Terbit (Aktif).
     *
     * @param  array{
     *     kategori_id: int,
     *     mode: string,
     *     judul: string,
     *     deskripsi: string,
     *     anggaran_min: string|float|int,
     *     anggaran_maks: string|float|int,
     *     tenggat: string,
     *     action: string
     * }  $data
     */
    public function buatLowongan(KlienProfile $klien, array $data): Lowongan
    {
        return DB::transaction(function () use ($klien, $data) {
            $isPublish = ($data['action'] ?? '') === 'publish';
            $status = $isPublish ? StatusLowongan::AKTIF : StatusLowongan::DRAF;
            $waktuTerbit = $isPublish ? now() : null;

            /** @var Lowongan $lowongan */
            $lowongan = Lowongan::create([
                'klien_profile_id' => $klien->id,
                'kategori_id' => $data['kategori_id'],
                'mode' => $data['mode'],
                'judul' => $data['judul'],
                'deskripsi' => $data['deskripsi'],
                'anggaran_min' => $data['anggaran_min'],
                'anggaran_maks' => $data['anggaran_maks'],
                'tenggat' => $data['tenggat'],
                'status' => $status,
                'waktu_terbit' => $waktuTerbit,
            ]);

            // Catat log aktivitas (Aturan Keras #8 & NFR-12)
            $aksiLog = $isPublish ? 'menerbitkan_lowongan' : 'menyimpan_draf_lowongan';
            $this->logAktivitasService->catat(
                $klien->user_id,
                $aksiLog,
                $lowongan,
                null,
                $lowongan->toArray()
            );

            return $lowongan->load(['kategori', 'klienProfile']);
        });
    }
}
