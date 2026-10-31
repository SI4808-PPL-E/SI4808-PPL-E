<?php

declare(strict_types=1);

namespace App\Modules\Pengumuman\Services;

use App\Models\User;
use App\Modules\Pengumuman\Enums\StatusPengumuman;
use App\Modules\Shared\Models\Pengumuman;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PengumumanService
{
    private const DISK = 'local'; // disk privat: storage/app/private

    private const FOLDER = 'pengumuman';

    public function __construct(
        protected LogAktivitasService $logAktivitasService
    ) {}

    public function daftar(int $perPage = 10): LengthAwarePaginator
    {
        return Pengumuman::query()
            ->latest()
            ->paginate($perPage);
    }

    public function buat(User $admin, array $data, ?UploadedFile $banner): Pengumuman
    {
        $pengumuman = Pengumuman::create([
            'admin_id' => $admin->id,
            'judul' => $data['judul'],
            'isi' => $data['isi'],
            'banner_path' => $banner?->store(self::FOLDER, self::DISK) ?: null,
            'target' => $data['target'],
            'tanggal_mulai' => $data['tanggal_mulai'],
            'tanggal_selesai' => $data['tanggal_selesai'],
            'status' => StatusPengumuman::AKTIF->value,
        ]);

        $this->logAktivitasService->catat(
            userId: $admin->id,
            aksi: 'TAMBAH_PENGUMUMAN',
            entitas: $pengumuman,
            dataLama: null,
            dataBaru: $pengumuman->toArray()
        );

        return $pengumuman;
    }

    public function ubah(
        User $admin,
        Pengumuman $pengumuman,
        array $data,
        ?UploadedFile $banner,
        bool $hapusBanner = false
    ): Pengumuman {
        $dataLama = $pengumuman->toArray();
        $bannerPath = $pengumuman->banner_path;

        if ($banner !== null) {
            $pathBaru = $banner->store(self::FOLDER, self::DISK);
            if ($pathBaru !== false) {
                $this->hapusBerkas($bannerPath);
                $bannerPath = $pathBaru;
            }
        } elseif ($hapusBanner) {
            $this->hapusBerkas($bannerPath);
            $bannerPath = null;
        }

        $pengumuman->update([
            'judul' => $data['judul'],
            'isi' => $data['isi'],
            'banner_path' => $bannerPath,
            'target' => $data['target'],
            'tanggal_mulai' => $data['tanggal_mulai'],
            'tanggal_selesai' => $data['tanggal_selesai'],
        ]);

        $this->logAktivitasService->catat(
            userId: $admin->id,
            aksi: 'UBAH_PENGUMUMAN',
            entitas: $pengumuman,
            dataLama: $dataLama,
            dataBaru: $pengumuman->toArray()
        );

        return $pengumuman;
    }

    /**
     * Menonaktifkan pengumuman aktif, atau mengaktifkan kembali yang nonaktif.
     */
    public function ubahStatus(User $admin, Pengumuman $pengumuman): Pengumuman
    {
        $dataLama = $pengumuman->toArray();

        $statusBaru = $pengumuman->status === StatusPengumuman::AKTIF->value
            ? StatusPengumuman::NONAKTIF
            : StatusPengumuman::AKTIF;

        $pengumuman->update(['status' => $statusBaru->value]);

        $this->logAktivitasService->catat(
            userId: $admin->id,
            aksi: $statusBaru === StatusPengumuman::NONAKTIF ? 'NONAKTIFKAN_PENGUMUMAN' : 'AKTIFKAN_PENGUMUMAN',
            entitas: $pengumuman,
            dataLama: $dataLama,
            dataBaru: $pengumuman->toArray()
        );

        return $pengumuman;
    }

    public function hapus(User $admin, Pengumuman $pengumuman): void
    {
        $dataLama = $pengumuman->toArray();

        $this->hapusBerkas($pengumuman->banner_path);
        $pengumuman->delete();

        $this->logAktivitasService->catat(
            userId: $admin->id,
            aksi: 'HAPUS_PENGUMUMAN',
            entitas: $pengumuman,
            dataLama: $dataLama,
            dataBaru: null
        );
    }

    public function bannerResponse(Pengumuman $pengumuman): StreamedResponse
    {
        $path = $pengumuman->banner_path;

        if (! $path || ! Storage::disk(self::DISK)->exists($path)) {
            abort(404, 'Banner pengumuman tidak ditemukan.');
        }

        return Storage::disk(self::DISK)->response($path);
    }

    private function hapusBerkas(?string $path): void
    {
        if ($path && Storage::disk(self::DISK)->exists($path)) {
            Storage::disk(self::DISK)->delete($path);
        }
    }
}
