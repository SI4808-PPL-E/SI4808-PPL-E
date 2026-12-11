<?php

declare(strict_types=1);

namespace App\Modules\Konfigurasi\Services;

use App\Models\User;
use App\Modules\Konfigurasi\Models\JenisDokumen;
use App\Modules\Konfigurasi\Models\Keahlian;
use App\Modules\Konfigurasi\Models\PengaturanSistem;
use App\Modules\Lowongan\Models\KategoriKeahlian;
use App\Modules\Profil\Models\TingkatPengalaman;
use App\Modules\Shared\Services\LogAktivitasService;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;

class ConfigurationService
{
    private const TIPE_KUNCI = [
        'biaya_layanan_klien_persen' => 'persentase',
        'biaya_layanan_freelancer_persen' => 'persentase',
        'batas_setoran_escrow_hari' => 'hari',
        'batas_konfirmasi_lamaran_hari' => 'hari',
        'retensi_dokumen_hari' => 'hari',
    ];

    public function __construct(
        private readonly LogAktivitasService $logAktivitasService
    ) {}

    /** @return list<string> */
    public static function kunciYangDidukung(): array
    {
        return array_keys(self::TIPE_KUNCI);
    }

    public static function tipeUntuk(string $kunci): ?string
    {
        return self::TIPE_KUNCI[$kunci] ?? null;
    }

    /** @return Collection<int, PengaturanSistem> */
    public function daftar(): Collection
    {
        return PengaturanSistem::query()->orderBy('kunci')->get();
    }

    /**
     * @return list<array{id:int,nama:string,jalur:string,wajib:bool,kelompok_alternatif:?string,aktif:bool,terpakai:bool}>
     */
    public function daftarJenisDokumen(): array
    {
        $jumlahDokumen = $this->jumlahPenggunaanDokumen();

        return JenisDokumen::query()
            ->orderBy('jalur')
            ->orderBy('nama')
            ->get()
            ->map(fn (JenisDokumen $jenis): array => [
                'id' => $jenis->id,
                'nama' => $jenis->nama,
                'jalur' => $jenis->jalur,
                'wajib' => $jenis->wajib,
                'kelompok_alternatif' => $jenis->kelompok_alternatif,
                'aktif' => $jenis->aktif,
                'terpakai' => (int) ($jumlahDokumen[$jenis->id] ?? 0) > 0,
            ])
            ->all();
    }

    /**
     * @return list<array{id:int,nama:string,aktif:bool,terpakai:bool}>
     */
    public function daftarKategoriKeahlian(): array
    {
        $jumlahLowongan = DB::table('lowongan')
            ->select('kategori_id')
            ->selectRaw('COUNT(*) AS total')
            ->groupBy('kategori_id')
            ->pluck('total', 'kategori_id');

        return KategoriKeahlian::query()
            ->orderBy('nama')
            ->get()
            ->map(fn (KategoriKeahlian $kategori): array => [
                'id' => $kategori->id,
                'nama' => $kategori->nama,
                'aktif' => $kategori->aktif,
                'terpakai' => (int) ($jumlahLowongan[$kategori->id] ?? 0) > 0,
            ])
            ->all();
    }

    /**
     * @return list<array{id:int,nama:string,aktif:bool,terpakai:bool}>
     */
    public function daftarKeahlian(): array
    {
        $jumlahProfil = DB::table('freelancer_keahlian')
            ->select('keahlian_id')
            ->selectRaw('COUNT(*) AS total')
            ->groupBy('keahlian_id')
            ->pluck('total', 'keahlian_id');

        return Keahlian::query()
            ->orderBy('nama')
            ->get()
            ->map(fn (Keahlian $keahlian): array => [
                'id' => $keahlian->id,
                'nama' => $keahlian->nama,
                'aktif' => $keahlian->aktif,
                'terpakai' => (int) ($jumlahProfil[$keahlian->id] ?? 0) > 0,
            ])
            ->all();
    }

    /** @param array{nama:string,jalur:string,wajib:bool|string|int,kelompok_alternatif:?string,aktif?:bool|string|int} $data */
    public function buatJenisDokumen(User $admin, array $data): JenisDokumen
    {
        return DB::transaction(function () use ($admin, $data): JenisDokumen {
            $jenis = JenisDokumen::query()->create([
                'nama' => $data['nama'],
                'jalur' => $data['jalur'],
                'wajib' => (bool) $data['wajib'],
                'kelompok_alternatif' => $data['kelompok_alternatif'] ?: null,
                'aktif' => (bool) ($data['aktif'] ?? true),
            ]);

            $this->pastikanPersyaratanDokumenAda($jenis->jalur);
            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'TAMBAH_JENIS_DOKUMEN',
                entitas: $jenis,
                dataBaru: $this->dataJenisDokumen($jenis)
            );

            return $jenis;
        });
    }

    /** @param array{nama:string,jalur:string,wajib:bool|string|int,kelompok_alternatif:?string,aktif?:bool|string|int} $data */
    public function perbaruiJenisDokumen(User $admin, JenisDokumen $jenis, array $data): JenisDokumen
    {
        return DB::transaction(function () use ($admin, $jenis, $data): JenisDokumen {
            $jenis = JenisDokumen::query()->whereKey($jenis->getKey())->lockForUpdate()->firstOrFail();
            $dataLama = $this->dataJenisDokumen($jenis);
            $jalurLama = $jenis->jalur;

            $jenis->update([
                'nama' => $data['nama'],
                'jalur' => $data['jalur'],
                'wajib' => (bool) $data['wajib'],
                'kelompok_alternatif' => $data['kelompok_alternatif'] ?: null,
                'aktif' => (bool) ($data['aktif'] ?? $jenis->aktif),
            ]);

            $this->pastikanPersyaratanDokumenAda($jalurLama, $jenis->jalur);
            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'UBAH_JENIS_DOKUMEN',
                entitas: $jenis,
                dataLama: $dataLama,
                dataBaru: $this->dataJenisDokumen($jenis)
            );

            return $jenis;
        });
    }

    public function hapusJenisDokumen(User $admin, JenisDokumen $jenis): void
    {
        DB::transaction(function () use ($admin, $jenis): void {
            $jenis = JenisDokumen::query()->whereKey($jenis->getKey())->lockForUpdate()->firstOrFail();

            if ($this->jenisDokumenTerpakai($jenis->getKey())) {
                throw ValidationException::withMessages([
                    'jenis_dokumen' => 'Jenis dokumen sudah dipakai dan hanya dapat dinonaktifkan.',
                ]);
            }

            $dataLama = $this->dataJenisDokumen($jenis);
            $jalur = $jenis->jalur;
            $jenis->delete();

            $this->pastikanPersyaratanDokumenAda($jalur);
            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'HAPUS_JENIS_DOKUMEN',
                entitas: $jenis,
                dataLama: $dataLama,
                dataBaru: null
            );
        });
    }

    /** @param array{nama:string,aktif?:bool|string|int} $data */
    public function buatKategoriKeahlian(User $admin, array $data): KategoriKeahlian
    {
        return DB::transaction(function () use ($admin, $data): KategoriKeahlian {
            $kategori = KategoriKeahlian::query()->create([
                'nama' => $data['nama'],
                'aktif' => (bool) ($data['aktif'] ?? true),
            ]);

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'TAMBAH_KATEGORI_KEAHLIAN',
                entitas: $kategori,
                dataBaru: $this->dataKategoriKeahlian($kategori)
            );

            return $kategori;
        });
    }

    /** @param array{nama:string,aktif?:bool|string|int} $data */
    public function perbaruiKategoriKeahlian(User $admin, KategoriKeahlian $kategori, array $data): KategoriKeahlian
    {
        return DB::transaction(function () use ($admin, $kategori, $data): KategoriKeahlian {
            $kategori = KategoriKeahlian::query()->whereKey($kategori->getKey())->lockForUpdate()->firstOrFail();
            $dataLama = $this->dataKategoriKeahlian($kategori);

            $kategori->update([
                'nama' => $data['nama'],
                'aktif' => (bool) ($data['aktif'] ?? $kategori->aktif),
            ]);

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'UBAH_KATEGORI_KEAHLIAN',
                entitas: $kategori,
                dataLama: $dataLama,
                dataBaru: $this->dataKategoriKeahlian($kategori)
            );

            return $kategori;
        });
    }

    public function hapusKategoriKeahlian(User $admin, KategoriKeahlian $kategori): void
    {
        DB::transaction(function () use ($admin, $kategori): void {
            $kategori = KategoriKeahlian::query()->whereKey($kategori->getKey())->lockForUpdate()->firstOrFail();

            if ($this->kategoriKeahlianTerpakai($kategori->getKey())) {
                throw ValidationException::withMessages([
                    'kategori_keahlian' => 'Kategori sudah dipakai dan hanya dapat dinonaktifkan.',
                ]);
            }

            $dataLama = $this->dataKategoriKeahlian($kategori);
            $kategori->delete();

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'HAPUS_KATEGORI_KEAHLIAN',
                entitas: $kategori,
                dataLama: $dataLama,
                dataBaru: null
            );
        });
    }

    /** @param array{nama:string,aktif?:bool|string|int} $data */
    public function buatKeahlian(User $admin, array $data): Keahlian
    {
        return DB::transaction(function () use ($admin, $data): Keahlian {
            $keahlian = Keahlian::query()->create([
                'nama' => $data['nama'],
                'aktif' => (bool) ($data['aktif'] ?? true),
            ]);

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'TAMBAH_KEAHLIAN',
                entitas: $keahlian,
                dataBaru: $this->dataKeahlian($keahlian)
            );

            return $keahlian;
        });
    }

    /** @param array{nama:string,aktif?:bool|string|int} $data */
    public function perbaruiKeahlian(User $admin, Keahlian $keahlian, array $data): Keahlian
    {
        return DB::transaction(function () use ($admin, $keahlian, $data): Keahlian {
            $keahlian = Keahlian::query()->whereKey($keahlian->getKey())->lockForUpdate()->firstOrFail();
            $dataLama = $this->dataKeahlian($keahlian);

            $keahlian->update([
                'nama' => $data['nama'],
                'aktif' => (bool) ($data['aktif'] ?? $keahlian->aktif),
            ]);

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'UBAH_KEAHLIAN',
                entitas: $keahlian,
                dataLama: $dataLama,
                dataBaru: $this->dataKeahlian($keahlian)
            );

            return $keahlian;
        });
    }

    public function hapusKeahlian(User $admin, Keahlian $keahlian): void
    {
        DB::transaction(function () use ($admin, $keahlian): void {
            $keahlian = Keahlian::query()->whereKey($keahlian->getKey())->lockForUpdate()->firstOrFail();

            if ($keahlian->freelancerProfiles()->exists()) {
                throw ValidationException::withMessages([
                    'keahlian' => 'Keahlian sudah dipakai dan hanya dapat dinonaktifkan.',
                ]);
            }

            $dataLama = $this->dataKeahlian($keahlian);
            $keahlian->delete();

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'HAPUS_KEAHLIAN',
                entitas: $keahlian,
                dataLama: $dataLama,
                dataBaru: null
            );
        });
    }

    /** @return Collection<int, TingkatPengalaman> */
    public function daftarTingkat(): Collection
    {
        return TingkatPengalaman::query()
            ->orderBy('rentang_bulan_min')
            ->orderBy('id')
            ->get();
    }

    /**
     * @return list<array{id:int,nama:string,rentang_bulan_min:int,rentang_bulan_max:?int,kuota_lamaran_harian:int,kuota_berikutnya:?int,berlaku_mulai:?string}>
     */
    public function daftarTingkatUntukKonfigurasi(): array
    {
        return $this->daftarTingkat()
            ->map(fn (TingkatPengalaman $tingkat): array => [
                'id' => $tingkat->id,
                'nama' => $tingkat->nama,
                'rentang_bulan_min' => $tingkat->rentang_bulan_min,
                'rentang_bulan_max' => $tingkat->rentang_bulan_max,
                'kuota_lamaran_harian' => $this->kuotaLamaranHarianEfektif($tingkat),
                'kuota_berikutnya' => $tingkat->berlaku_mulai?->isFuture()
                    ? $tingkat->kuota_berikutnya
                    : null,
                'berlaku_mulai' => $tingkat->berlaku_mulai?->isFuture()
                    ? $tingkat->berlaku_mulai->toIso8601String()
                    : null,
            ])
            ->all();
    }

    public function bacaKuotaLamaranHarian(int $tingkatId): int
    {
        $tingkat = TingkatPengalaman::query()->find($tingkatId);

        if (! $tingkat) {
            throw ValidationException::withMessages([
                'tingkat_id' => 'Tingkat pengalaman tidak ditemukan.',
            ]);
        }

        return $this->kuotaLamaranHarianEfektif($tingkat);
    }

    /**
     * @param  array{rentang_bulan_min:int|string,rentang_bulan_max:int|string|null,kuota_lamaran_harian:int|string}  $data
     *
     * @throws ValidationException
     */
    public function perbaruiTingkat(User $admin, int $tingkatId, array $data): TingkatPengalaman
    {
        return DB::transaction(function () use ($admin, $tingkatId, $data): TingkatPengalaman {
            $tingkatList = TingkatPengalaman::query()
                ->orderBy('id')
                ->lockForUpdate()
                ->get();
            $tingkat = $tingkatList->firstWhere('id', $tingkatId);

            if (! $tingkat) {
                throw ValidationException::withMessages([
                    'tingkat_id' => 'Tingkat pengalaman tidak ditemukan.',
                ]);
            }

            $rentangMin = (int) $data['rentang_bulan_min'];
            $rentangMax = $data['rentang_bulan_max'] === null
                ? null
                : (int) $data['rentang_bulan_max'];

            $this->pastikanRentangTingkatValid($tingkatList, $tingkatId, $rentangMin, $rentangMax);

            $waktuSekarang = CarbonImmutable::now('UTC');
            $tanggalBerlakuBerikutnya = CarbonImmutable::now('Asia/Jakarta')
                ->addDay()
                ->startOfDay();
            $waktuBerlakuBerikutnya = null;
            $kuotaAktif = $this->kuotaLamaranHarianEfektif($tingkat);
            $kuotaDiminta = (int) $data['kuota_lamaran_harian'];
            $jadwalMasihAkanDatang = $tingkat->kuota_berikutnya !== null
                && $tingkat->berlaku_mulai !== null
                && $tingkat->berlaku_mulai->greaterThan($waktuSekarang);

            $dataLama = $this->dataTingkat($tingkat, $kuotaAktif);

            $tingkat->rentang_bulan_min = $rentangMin;
            $tingkat->rentang_bulan_max = $rentangMax;

            if ($jadwalMasihAkanDatang && $kuotaDiminta === $kuotaAktif) {
                $tingkat->kuota_lamaran_harian = $kuotaAktif;
                $tingkat->kuota_berikutnya = null;
                $tingkat->berlaku_mulai = null;
            } elseif (! $jadwalMasihAkanDatang && $kuotaDiminta !== $kuotaAktif) {
                $tingkat->kuota_lamaran_harian = $kuotaAktif;
                $tingkat->kuota_berikutnya = $kuotaDiminta;
                $tingkat->berlaku_mulai = null;
                $waktuBerlakuBerikutnya = $tanggalBerlakuBerikutnya->format('Y-m-d H:i:sP');
            } elseif ($jadwalMasihAkanDatang && $kuotaDiminta !== $tingkat->kuota_berikutnya) {
                $tingkat->kuota_berikutnya = $kuotaDiminta;
                $tingkat->berlaku_mulai = null;
                $waktuBerlakuBerikutnya = $tanggalBerlakuBerikutnya->format('Y-m-d H:i:sP');
            } elseif (! $jadwalMasihAkanDatang) {
                $tingkat->kuota_lamaran_harian = $kuotaAktif;
                $tingkat->kuota_berikutnya = null;
                $tingkat->berlaku_mulai = null;
            }

            $tingkat->save();
            if ($waktuBerlakuBerikutnya !== null) {
                DB::table('tingkat_pengalaman')
                    ->where('id', $tingkat->id)
                    ->update(['berlaku_mulai' => $waktuBerlakuBerikutnya]);
                $tingkat->refresh();
            }

            $dataBaru = $this->dataTingkat($tingkat, $this->kuotaLamaranHarianEfektif($tingkat));

            if ($dataLama !== $dataBaru) {
                $this->logAktivitasService->catat(
                    userId: $admin->id,
                    aksi: 'UBAH_TINGKAT_PENGALAMAN',
                    entitas: $tingkat,
                    dataLama: $dataLama,
                    dataBaru: $dataBaru
                );
            }

            return $tingkat;
        });
    }

    public function kuotaLamaranHarianEfektif(TingkatPengalaman $tingkat): int
    {
        if (
            $tingkat->kuota_berikutnya !== null
            && $tingkat->berlaku_mulai !== null
            && ! $tingkat->berlaku_mulai->isFuture()
        ) {
            return $tingkat->kuota_berikutnya;
        }

        return $tingkat->kuota_lamaran_harian;
    }

    /**
     * @throws ValidationException
     */
    public function validasiTingkat(int $tingkatId, int $totalBulanPengalaman): TingkatPengalaman
    {
        $tingkat = TingkatPengalaman::query()->find($tingkatId);

        if (! $tingkat) {
            throw ValidationException::withMessages([
                'tingkat_id' => 'Tingkat pengalaman tidak ditemukan.',
            ]);
        }

        $memenuhiBatasBawah = $totalBulanPengalaman >= $tingkat->rentang_bulan_min;
        $memenuhiBatasAtas = $tingkat->rentang_bulan_max === null
            || $totalBulanPengalaman <= $tingkat->rentang_bulan_max;

        if (! $memenuhiBatasBawah || ! $memenuhiBatasAtas) {
            throw ValidationException::withMessages([
                'tingkat_id' => sprintf(
                    'Tingkat %s berlaku untuk pengalaman %s bulan, sedangkan profil tercatat %d bulan.',
                    $tingkat->nama,
                    $this->labelRentangBulan($tingkat),
                    $totalBulanPengalaman
                ),
            ]);
        }

        return $tingkat;
    }

    private function labelRentangBulan(TingkatPengalaman $tingkat): string
    {
        if ($tingkat->rentang_bulan_max === null) {
            return "mulai {$tingkat->rentang_bulan_min}";
        }

        return "{$tingkat->rentang_bulan_min}-{$tingkat->rentang_bulan_max}";
    }

    /**
     * @param  Collection<int, TingkatPengalaman>  $tingkatList
     *
     * @throws ValidationException
     */
    private function pastikanRentangTingkatValid(
        Collection $tingkatList,
        int $tingkatId,
        int $rentangMin,
        ?int $rentangMax
    ): void {
        if ($rentangMax !== null && $rentangMax < $rentangMin) {
            throw ValidationException::withMessages([
                'rentang_bulan_max' => 'Batas maksimum harus sama dengan atau lebih besar dari batas minimum.',
            ]);
        }

        foreach ($tingkatList as $tingkatLain) {
            if ($tingkatLain->id === $tingkatId) {
                continue;
            }

            $batasAtasLain = $tingkatLain->rentang_bulan_max ?? PHP_INT_MAX;
            $batasAtasBaru = $rentangMax ?? PHP_INT_MAX;
            $rentangBertumpangTindih = $rentangMin <= $batasAtasLain
                && $tingkatLain->rentang_bulan_min <= $batasAtasBaru;

            if ($rentangBertumpangTindih) {
                throw ValidationException::withMessages([
                    'rentang_bulan_min' => "Rentang pengalaman bertumpang tindih dengan tingkat {$tingkatLain->nama}.",
                ]);
            }
        }
    }

    /**
     * @return array{nama:string,rentang_bulan_min:int,rentang_bulan_max:?int,kuota_lamaran_harian:int,kuota_berikutnya:?int,berlaku_mulai:?string}
     */
    private function dataTingkat(TingkatPengalaman $tingkat, int $kuotaEfektif): array
    {
        return [
            'nama' => $tingkat->nama,
            'rentang_bulan_min' => $tingkat->rentang_bulan_min,
            'rentang_bulan_max' => $tingkat->rentang_bulan_max,
            'kuota_lamaran_harian' => $kuotaEfektif,
            'kuota_berikutnya' => $tingkat->kuota_berikutnya,
            'berlaku_mulai' => $tingkat->berlaku_mulai?->toIso8601String(),
        ];
    }

    public function baca(string $kunci): string|int
    {
        return $this->bacaBanyak([$kunci])[$kunci];
    }

    /**
     * @param  list<string>  $kunci
     * @return array<string, string|int>
     *
     * Membaca beberapa pengaturan dengan satu query. Pembacaan tingkat pengalaman
     * dapat ditambahkan sebagai sumber lain tanpa mengubah akses key-value ini.
     *
     * @throws ValidationException
     */
    public function bacaBanyak(array $kunci): array
    {
        foreach ($kunci as $item) {
            $this->pastikanKunciDikenal($item);
        }

        if ($kunci === []) {
            return [];
        }

        $pengaturan = PengaturanSistem::query()
            ->whereIn('kunci', $kunci)
            ->get()
            ->keyBy('kunci');

        $hasil = [];

        foreach ($kunci as $item) {
            $baris = $pengaturan->get($item);

            if (! $baris) {
                throw ValidationException::withMessages([
                    'kunci' => "Pengaturan [{$item}] belum tersedia.",
                ]);
            }

            $hasil[$item] = $this->nilaiBertipe($baris);
        }

        return $hasil;
    }

    /** @throws ValidationException */
    public function validasiNilai(string $kunci, mixed $nilai): string
    {
        $tipe = self::tipeUntuk($kunci);

        if ($tipe === null) {
            throw ValidationException::withMessages([
                'kunci' => 'Kunci pengaturan tidak dikenal.',
            ]);
        }

        if (! is_string($nilai) || trim($nilai) === '') {
            throw ValidationException::withMessages([
                'nilai' => 'Nilai pengaturan wajib diisi.',
            ]);
        }

        $nilai = trim($nilai);

        if ($tipe === 'persentase') {
            if (! preg_match('/^\d+(?:\.\d+)?$/D', $nilai)) {
                throw ValidationException::withMessages([
                    'nilai' => 'Persentase harus berupa angka desimal antara 0 dan 100.',
                ]);
            }

            $scale = str_contains($nilai, '.') ? strlen(substr(strrchr($nilai, '.'), 1)) : 0;

            if (bccomp($nilai, '0', $scale) < 0 || bccomp($nilai, '100', $scale) > 0) {
                throw ValidationException::withMessages([
                    'nilai' => 'Persentase harus berada di antara 0 dan 100.',
                ]);
            }

            return $nilai;
        }

        if (! preg_match('/^[1-9]\d*$/D', $nilai) || filter_var($nilai, FILTER_VALIDATE_INT) === false) {
            throw ValidationException::withMessages([
                'nilai' => 'Nilai hari harus berupa bilangan bulat minimal 1.',
            ]);
        }

        return $nilai;
    }

    /** @throws ValidationException */
    public function perbarui(string $kunci, string $nilai, User $admin): PengaturanSistem
    {
        $nilai = $this->validasiNilai($kunci, $nilai);

        return DB::transaction(function () use ($kunci, $nilai, $admin): PengaturanSistem {
            $pengaturan = PengaturanSistem::query()
                ->where('kunci', $kunci)
                ->lockForUpdate()
                ->first();

            if (! $pengaturan) {
                throw ValidationException::withMessages([
                    'kunci' => "Pengaturan [{$kunci}] belum tersedia.",
                ]);
            }

            if ($pengaturan->tipe !== self::tipeUntuk($kunci)) {
                throw ValidationException::withMessages([
                    'kunci' => 'Tipe pengaturan tidak sesuai dengan definisi kunci.',
                ]);
            }

            $dataLama = [
                'kunci' => $pengaturan->kunci,
                'nilai' => $pengaturan->nilai,
                'tipe' => $pengaturan->tipe,
            ];

            $pengaturan->nilai = $nilai;
            $pengaturan->save();

            $this->logAktivitasService->catat(
                userId: $admin->id,
                aksi: 'UBAH_PENGATURAN_SISTEM',
                entitas: $pengaturan,
                dataLama: $dataLama,
                dataBaru: [
                    'kunci' => $pengaturan->kunci,
                    'nilai' => $pengaturan->nilai,
                    'tipe' => $pengaturan->tipe,
                ]
            );

            return $pengaturan;
        });
    }

    /** @throws ValidationException */
    private function pastikanKunciDikenal(string $kunci): void
    {
        if (self::tipeUntuk($kunci) === null) {
            throw ValidationException::withMessages([
                'kunci' => 'Kunci pengaturan tidak dikenal.',
            ]);
        }
    }

    /** @throws ValidationException */
    private function nilaiBertipe(PengaturanSistem $pengaturan): string|int
    {
        $tipeYangDiharapkan = self::tipeUntuk($pengaturan->kunci);

        if ($tipeYangDiharapkan === null || $pengaturan->tipe !== $tipeYangDiharapkan) {
            throw ValidationException::withMessages([
                'kunci' => "Definisi tipe pengaturan [{$pengaturan->kunci}] tidak valid.",
            ]);
        }

        return $pengaturan->tipe === 'persentase'
            ? $pengaturan->nilai
            : (int) $pengaturan->nilai;
    }

    /**
     * @param  list<string>  $jalur
     *
     * @throws ValidationException
     */
    private function pastikanPersyaratanDokumenAda(string ...$jalur): void
    {
        foreach (array_unique($jalur) as $namaJalur) {
            $adaPersyaratan = JenisDokumen::query()
                ->where('jalur', $namaJalur)
                ->where('aktif', true)
                ->where(function ($query): void {
                    $query->where('wajib', true)
                        ->orWhereNotNull('kelompok_alternatif');
                })
                ->exists();

            if (! $adaPersyaratan) {
                throw ValidationException::withMessages([
                    'jalur' => "Jalur {$namaJalur} harus memiliki minimal satu persyaratan dokumen aktif.",
                ]);
            }
        }
    }

    private function jenisDokumenTerpakai(int $jenisDokumenId): bool
    {
        return Schema::hasTable('dokumen_verifikasi')
            && DB::table('dokumen_verifikasi')
                ->where('jenis_dokumen_id', $jenisDokumenId)
                ->exists();
    }

    private function kategoriKeahlianTerpakai(int $kategoriId): bool
    {
        return DB::table('lowongan')->where('kategori_id', $kategoriId)->exists();
    }

    /**
     * @return array{id:int,nama:string,jalur:string,wajib:bool,kelompok_alternatif:?string,aktif:bool}
     */
    private function dataJenisDokumen(JenisDokumen $jenis): array
    {
        return [
            'id' => $jenis->id,
            'nama' => $jenis->nama,
            'jalur' => $jenis->jalur,
            'wajib' => $jenis->wajib,
            'kelompok_alternatif' => $jenis->kelompok_alternatif,
            'aktif' => $jenis->aktif,
        ];
    }

    /**
     * @return array{id:int,nama:string,aktif:bool}
     */
    private function dataKategoriKeahlian(KategoriKeahlian $kategori): array
    {
        return [
            'id' => $kategori->id,
            'nama' => $kategori->nama,
            'aktif' => $kategori->aktif,
        ];
    }

    /**
     * @return array{id:int,nama:string,aktif:bool}
     */
    private function dataKeahlian(Keahlian $keahlian): array
    {
        return [
            'id' => $keahlian->id,
            'nama' => $keahlian->nama,
            'aktif' => $keahlian->aktif,
        ];
    }

    /**
     * @return \Illuminate\Support\Collection<int, int>
     */
    private function jumlahPenggunaanDokumen(): \Illuminate\Support\Collection
    {
        if (! Schema::hasTable('dokumen_verifikasi')) {
            return collect();
        }

        return DB::table('dokumen_verifikasi')
            ->select('jenis_dokumen_id')
            ->selectRaw('COUNT(*) AS total')
            ->groupBy('jenis_dokumen_id')
            ->pluck('total', 'jenis_dokumen_id');
    }
}
