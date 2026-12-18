<?php

declare(strict_types=1);

namespace App\Modules\Proyek\Services;

use App\Models\User;
use App\Modules\Proyek\Models\DiskusiProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Auth\Access\Gate as GateInstance;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

/**
 * Logika bisnis Diskusi Proyek (PBI-M5-03 / UC-25).
 *
 * Kesepakatan penting:
 *  - Kolom final `pesan` (docs/modul-5.md masih menulis `isi`, dikoreksi terpisah).
 *  - Balasan SATU tingkat: membalas sebuah balasan ditolak.
 *  - Sunting/hapus tanpa batas waktu selama proyek Berjalan (ASUMSI TIM).
 *  - Tidak ada notifikasi apa pun; feedback antarmuka cukup toast UI.
 */
class DiskusiProyekService
{
    /**
     * Batas panjang pesan 2000 karakter. ASUMSI TIM (bukan dari proposal),
     * disimpan sebagai konstanta satu-satunya sumber (Aturan Keras PM).
     */
    public const PESAN_MAKS_KARAKTER = 2000;

    /**
     * Jumlah pesan tingkat atas per halaman. Halaman diambil dari
     * query parameter `page` (bawaan paginate() Laravel).
     */
    public const PESAN_PER_HALAMAN = 10;

    public function __construct(
        protected LogAktivitasService $logAktivitasService
    ) {}

    /**
     * Daftar diskusi berulir proyek (1 tingkat balasan), terpaginasi.
     *
     * Serialisasi EKSPLISIT ke array (kesepakatan PM): pesan terhapus hanya
     * dikirim sebagai penanda (id, parent_id, is_deleted, user, created_at, can)
     * TANPA kunci `pesan`, sehingga isi aslinya tidak pernah terkirim ke browser.
     * Balasan dimuat withTrashed() agar balasan terhapus tetap tampil sebagai
     * placeholder dan induk terhapus tidak menyembunyikan balasan aktifnya.
     *
     * @return array{data: list<array<string, mixed>>, can: array<string, bool>, meta: array<string, int>}
     */
    public function daftar(Proyek $proyek, User $user): array
    {
        $pesans = $proyek->pesans()
            // Pesan tingkat atas yang terhapus tetap dimuat agar tampil sebagai
            // placeholder balasan di bawahnya.
            ->withTrashed()
            ->whereNull('parent_id')
            ->with([
                'user:id,name',
                'replies' => fn (HasMany $query) => $query
                    ->withTrashed()
                    // Balasan terhapus tetap dimuat sebagai placeholder.
                    ->with(['user:id,name'])
                    ->orderBy('created_at')
                    ->orderBy('id'),
            ])
            ->orderBy('created_at')
            ->orderBy('id')
            ->paginate(self::PESAN_PER_HALAMAN)
            ->withQueryString();

        $pesans->getCollection()->each(function (DiskusiProyek $pesan) use ($proyek): void {
            $pesan->setRelation('proyek', $proyek);
            $pesan->replies->each(fn (DiskusiProyek $reply) => $reply->setRelation('proyek', $proyek));
        });

        $gate = Gate::forUser($user);

        return [
            'data' => $pesans->getCollection()
                ->map(fn (DiskusiProyek $pesan) => $this->serialisasiPesan($pesan, $gate))
                ->all(),
            'meta' => [
                'current_page' => $pesans->currentPage(),
                'last_page' => $pesans->lastPage(),
                'per_page' => $pesans->perPage(),
                'total' => $pesans->total(),
            ],
            'can' => [
                'kirim' => $gate->allows('kirim', [DiskusiProyek::class, $proyek]),
            ],
        ];
    }

    /**
     * Tentukan apakah pengguna merupakan Klien atau Freelancer proyek.
     */
    public function adalahPartisipan(Proyek $proyek, User $user): bool
    {
        return ($user->isKlien() && $user->klienProfile?->id === $proyek->klien_profile_id)
            || ($user->isFreelancer() && $user->freelancerProfile?->id === $proyek->freelancer_profile_id);
    }

    /**
     * Bentuk props diskusi aman untuk pengguna yang bukan partisipan.
     *
     * @return array{data: list<array<string, mixed>>, can: array{ kirim: bool }, meta: array{current_page: int, last_page: int, per_page: int, total: int}}
     */
    public function daftarKosong(): array
    {
        return [
            'data' => [],
            'meta' => [
                'current_page' => 1,
                'last_page' => 1,
                'per_page' => self::PESAN_PER_HALAMAN,
                'total' => 0,
            ],
            'can' => [
                'kirim' => false,
            ],
        ];
    }

    /**
     * Kirim pesan tingkat atas (partisipan proyek, Klien maupun Freelancer).
     *
     * @param  array{pesan: string}  $data
     *
     * @throws ValidationException
     */
    public function kirim(Proyek $proyek, User $user, array $data): DiskusiProyek
    {
        return DB::transaction(function () use ($proyek, $user, $data) {
            /** @var Proyek $lockedProyek */
            $lockedProyek = Proyek::query()
                ->where('id', $proyek->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (! $lockedProyek->isBerjalan()) {
                throw ValidationException::withMessages([
                    'proyek' => 'Diskusi hanya dapat ditulis pada proyek yang berstatus Berjalan.',
                ]);
            }

            return $lockedProyek->pesans()->create([
                'user_id' => $user->id,
                'pesan' => $data['pesan'],
            ]);
        });
    }

    /**
     * Balas pesan tingkat atas. Membalas sebuah balasan (tingkat dua) ditolak;
     * induk harus pesan tingkat atas milik proyek yang sama (binding rute
     * sudah terscope ke proyek) dan belum dihapus.
     *
     * @param  array{pesan: string}  $data
     *
     * @throws ValidationException
     */
    public function balas(DiskusiProyek $induk, User $user, array $data): DiskusiProyek
    {
        return DB::transaction(function () use ($induk, $user, $data) {
            /** @var Proyek $lockedProyek */
            $lockedProyek = Proyek::query()
                ->where('id', $induk->proyek_id)
                ->lockForUpdate()
                ->firstOrFail();

            if (! $lockedProyek->isBerjalan()) {
                throw ValidationException::withMessages([
                    'proyek' => 'Diskusi hanya dapat ditulis pada proyek yang berstatus Berjalan.',
                ]);
            }

            $induk = $lockedProyek->pesans()->withTrashed()->findOrFail($induk->getKey());

            if ($induk->isReply()) {
                throw ValidationException::withMessages([
                    'parent_id' => 'Balasan hanya diperbolehkan pada pesan tingkat atas (satu tingkat).',
                ]);
            }

            if ($induk->trashed()) {
                throw ValidationException::withMessages([
                    'parent_id' => 'Pesan induk sudah dihapus, tidak dapat dibalas.',
                ]);
            }

            return $lockedProyek->pesans()->create([
                'user_id' => $user->id,
                'parent_id' => $induk->id,
                'pesan' => $data['pesan'],
            ]);
        });
    }

    /**
     * Sunting pesan milik sendiri. Tanpa batas waktu selama proyek Berjalan
     * (ASUMSI TIM); umur pesan tidak membatasi penyuntingan.
     *
     * @param  array{pesan: string}  $data
     *
     * @throws ValidationException
     */
    public function sunting(DiskusiProyek $pesan, array $data): DiskusiProyek
    {
        return DB::transaction(function () use ($pesan, $data) {
            /** @var Proyek $lockedProyek */
            $lockedProyek = Proyek::query()
                ->where('id', $pesan->proyek_id)
                ->lockForUpdate()
                ->firstOrFail();

            if (! $lockedProyek->isBerjalan()) {
                throw ValidationException::withMessages([
                    'proyek' => 'Pesan hanya dapat disunting pada proyek yang berstatus Berjalan.',
                ]);
            }

            $pesan = $lockedProyek->pesans()->findOrFail($pesan->getKey());

            // Hanya kolom pesan yang disunting; tidak ada kode lain yang
            // menyentuh updated_at pesan aktif.
            $pesan->update(['pesan' => $data['pesan']]);

            return $pesan->fresh();
        });
    }

    /**
     * Hapus pesan milik sendiri via soft delete. Pesan terhapus jadi placeholder,
     * balasannya dipertahankan. Dicatat ke log_aktivitas (NFR-12).
     *
     * @throws ValidationException
     */
    public function hapus(DiskusiProyek $pesan, ?int $userId = null): void
    {
        DB::transaction(function () use ($pesan, $userId) {
            /** @var Proyek $lockedProyek */
            $lockedProyek = Proyek::query()
                ->where('id', $pesan->proyek_id)
                ->lockForUpdate()
                ->firstOrFail();

            if (! $lockedProyek->isBerjalan()) {
                throw ValidationException::withMessages([
                    'proyek' => 'Pesan hanya dapat dihapus pada proyek yang berstatus Berjalan.',
                ]);
            }

            $pesan = $lockedProyek->pesans()->findOrFail($pesan->getKey());
            $this->logAktivitasService->catat(
                userId: $userId,
                aksi: 'HAPUS_PESAN_DISKUSI',
                entitas: $pesan,
                dataLama: $pesan->toArray(),
                dataBaru: null
            );

            $pesan->delete();
        });
    }

    /**
     * Serialisasi EKSPLISIT pesan ke array. Untuk pesan terhapus, kunci `pesan`
     * TIDAK ADA di hasil (bukan null) sehingga isi aslinya tidak bocor ke props.
     */
    private function serialisasiPesan(DiskusiProyek $pesan, GateInstance $gate): array
    {
        $penulis = [
            'id' => $pesan->user->id,
            'name' => $pesan->user->name,
        ];

        if ($pesan->trashed()) {
            // Koreksi PM: kunci dikirim eksplisit; teks placeholder
            // ("Pesan ini telah dihapus") diurus UI, bukan server.
            $array = [
                'id' => $pesan->id,
                'parent_id' => $pesan->parent_id,
                'is_deleted' => true,
                'user' => $penulis,
                'created_at' => $pesan->created_at?->format('Y-m-d H:i:s'),
                'can' => [
                    'sunting' => false,
                    'hapus' => false,
                ],
            ];
        } else {
            $array = [
                'id' => $pesan->id,
                'parent_id' => $pesan->parent_id,
                'is_deleted' => false,
                'pesan' => $pesan->pesan,
                // Penanda "diubah" = updated_at > created_at (ASUMSI TIM).
                'diubah' => $pesan->isDiubah(),
                'user' => $penulis,
                'created_at' => $pesan->created_at?->format('Y-m-d H:i:s'),
                'can' => [
                    'sunting' => $gate->allows('sunting', $pesan),
                    'hapus' => $gate->allows('hapus', $pesan),
                ],
            ];
        }

        // Balasan 1 tingkat (termasuk placeholder balasan yang terhapus);
        // hanya di kumpulan yang sudah di-eager load (pesans top-level),
        // supaya tidak terjadi N+1 pada bulatan balasan bertingkat.
        $array['replies'] = $pesan->relationLoaded('replies')
            ? $pesan->replies->map(fn (DiskusiProyek $balasan) => $this->serialisasiPesan($balasan, $gate))->all()
            : [];

        return $array;
    }
}
