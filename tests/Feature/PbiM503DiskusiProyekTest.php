<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\DiskusiProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\LogAktivitas;
use Carbon\Carbon;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * PBI-M5-03 / UC-25 Diskusi Proyek.
 *
 * Kesepakatan PM yang diuji:
 *  - kolom `pesan` (docs masih `isi`, dikoreksi terpisah);
 *  - balasan SATU tingkat; balasan terhapus tetap tampil sebagai placeholder;
 *  - isi pesan terhapus tidak boleh ada di props Inertia apa pun;
 *  - binding {pesan} terscope ke proyek -> pesan proyek lain = 404;
 *  - penanda "diubah" dari updated_at > created_at (ASUMSI TIM);
 *  - 2000 karakter = ASUMSI TIM (bukan dari proposal).
 */
class PbiM503DiskusiProyekTest extends TestCase
{
    use RefreshDatabase;

    private User $klienUser;

    private KlienProfile $klienProfile;

    private User $freelancerUser;

    private User $nonPartisipanUser;

    private Proyek $proyekBerjalan;

    private Proyek $proyekNonBerjalan;

    private Proyek $proyekLain;

    protected function setUp(): void
    {
        parent::setUp();

        $this->klienUser = User::factory()->create(['role' => Role::KLIEN]);
        $this->klienProfile = KlienProfile::create([
            'user_id' => $this->klienUser->id,
            'nama_organisasi' => 'Toko Roti Lestari',
            'jenis' => 'UMKM',
            'alamat' => 'Jl. Malioboro No. 12',
        ]);

        $this->freelancerUser = User::factory()->create(['role' => Role::FREELANCER]);
        $freelancerProfile = FreelancerProfile::create([
            'user_id' => $this->freelancerUser->id,
            'bio' => 'Fullstack Developer',
            'total_bulan_pengalaman' => 24,
        ]);

        // User dengan user_id valid tapi BUKAN partisipan proyek.
        $this->nonPartisipanUser = User::factory()->create(['role' => Role::FREELANCER]);
        FreelancerProfile::create([
            'user_id' => $this->nonPartisipanUser->id,
            'bio' => 'Not Part Of This Project',
            'total_bulan_pengalaman' => 5,
        ]);

        $this->proyekBerjalan = Proyek::create([
            'klien_profile_id' => $this->klienProfile->id,
            'freelancer_profile_id' => $freelancerProfile->id,
            'status' => StatusProyek::BERJALAN,
            'harga_disepakati' => '2500000.00',
            'tgl_mulai' => now(),
        ]);

        // Proyek bukan "Berjalan": diskusi read-only (baca boleh, tulis ditolak).
        $this->proyekNonBerjalan = Proyek::create([
            'klien_profile_id' => $this->klienProfile->id,
            'freelancer_profile_id' => $freelancerProfile->id,
            'status' => StatusProyek::MENUNGGU_PENDANAAN,
            'harga_disepakati' => '1000000.00',
        ]);

        $this->proyekLain = Proyek::create([
            'klien_profile_id' => $this->klienProfile->id,
            'freelancer_profile_id' => $freelancerProfile->id,
            'status' => StatusProyek::BERJALAN,
            'harga_disepakati' => '500000.00',
        ]);
    }

    /**
     * Kirim pesan (Klien dan Freelancer, kedua partisipan boleh):
     * UC-25 happy path.
     */
    public function test_klien_dan_freelancer_pemilik_proyek_dapat_mengirim_pesan(): void
    {
        $resKlien = $this->actingAs($this->klienUser)
            ->post(route('proyek.diskusi.kirim', $this->proyekBerjalan), [
                'pesan' => 'Selamat pagi, wadah diskusi ini untuk koordinasi harian.',
            ]);

        $resKlien->assertRedirect();
        $this->assertDatabaseHas('diskusi_proyek', [
            'proyek_id' => $this->proyekBerjalan->id,
            'user_id' => $this->klienUser->id,
            'parent_id' => null,
            'pesan' => 'Selamat pagi, wadah diskusi ini untuk koordinasi harian.',
        ]);

        $resFreelancer = $this->actingAs($this->freelancerUser)
            ->post(route('proyek.diskusi.kirim', $this->proyekBerjalan), [
                'pesan' => 'Sip, akan saya mulai dari milestone pertama.',
            ]);

        $resFreelancer->assertRedirect();
        $this->assertDatabaseHas('diskusi_proyek', [
            'proyek_id' => $this->proyekBerjalan->id,
            'user_id' => $this->freelancerUser->id,
            'pesan' => 'Sip, akan saya mulai dari milestone pertama.',
        ]);

        // Pastikan props Inertia untuk partisipan proyek Berjalan mengizinkan kirim pesan.
        $this->actingAs($this->freelancerUser)
            ->get(route('proyek.show', $this->proyekBerjalan))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('diskusi.can.kirim', true));

        $this->actingAs($this->klienUser)
            ->get(route('proyek.show', $this->proyekBerjalan))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('diskusi.can.kirim', true));
    }

    /**
     * Balasan SATU tingkat diperbolehkan; membalas sebuah balasan (tingkat dua)
     * ditolak.
     */
    public function test_balasan_satu_tingkat_diperbolehkan_dan_tingkat_dua_ditolak(): void
    {
        $induk = $this->buatPesan('Pesan induk untuk membagi pekerjaan per modul.');
        $balasan = $this->buatPesan('Baik, saya ambil modul pembayaran.', ['parent_id' => $induk->id]);

        // Balas pesan tingkat atas -> OK
        $this->actingAs($this->klienUser)
            ->post(route('proyek.diskusi.balas', [$this->proyekBerjalan, $induk]), [
                'pesan' => 'Baik, saya kumpulan catatan desainnya sore ini.',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('diskusi_proyek', [
            'proyek_id' => $this->proyekBerjalan->id,
            'parent_id' => $induk->id,
            'pesan' => 'Baik, saya kumpulan catatan desainnya sore ini.',
        ]);

        // Membalas sebuah BALASAN (tingkat dua) -> ditolak
        $resBalasBalasan = $this->actingAs($this->freelancerUser)
            ->post(route('proyek.diskusi.balas', [$this->proyekBerjalan, $balasan]), [
                'pesan' => 'Ini percobaan balasan tingkat dua',
            ]);

        $resBalasBalasan->assertRedirect();
        $resBalasBalasan->assertSessionHasErrors('parent_id');
        $this->assertDatabaseMissing('diskusi_proyek', [
            'proyek_id' => $this->proyekBerjalan->id,
            'parent_id' => $balasan->id,
        ]);
    }

    /** Pesan kosong (UC-25 2a) dan lebih dari 2000 karakter ditolak. */
    public function test_pesan_kosong_dan_lebih_dari_2000_karakter_ditolak(): void
    {
        // Kosong
        $resKosong = $this->actingAs($this->klienUser)
            ->post(route('proyek.diskusi.kirim', $this->proyekBerjalan), ['pesan' => '']);
        $resKosong->assertRedirect();
        $resKosong->assertSessionHasErrors('pesan');

        // Spasi saja juga dianggap kosong
        $this->actingAs($this->klienUser)
            ->post(route('proyek.diskusi.kirim', $this->proyekBerjalan), ['pesan' => '   '])
            ->assertSessionHasErrors('pesan');

        // 2001 karakter (batas 2000 = ASUMSI TIM)
        $this->actingAs($this->klienUser)
            ->post(route('proyek.diskusi.kirim', $this->proyekBerjalan), [
                'pesan' => str_repeat('a', 2001),
            ])
            ->assertSessionHasErrors('pesan');

        $this->assertDatabaseCount('diskusi_proyek', 0);
    }

    /** Sunting & hapus HANYA pesan milik sendiri. */
    public function test_sunting_dan_hapus_hanya_pesan_milik_sendiri(): void
    {
        $pesanKlien = $this->buatPesan('Draft anggaran awal saya cantumkan di sini.', [
            'user_id' => $this->klienUser->id,
        ]);

        // Freelancer mencoba sunting pesan Klien -> 403
        $this->actingAs($this->freelancerUser)
            ->patch(route('proyek.diskusi.sunting', [$this->proyekBerjalan, $pesanKlien]), [
                'pesan' => 'Pesan diubah oleh orang lain',
            ])
            ->assertForbidden();

        // Non-partisipan (user_id valid, bukan anggota proyek) -> 403
        $this->actingAs($this->nonPartisipanUser)
            ->patch(route('proyek.diskusi.sunting', [$this->proyekBerjalan, $pesanKlien]), [
                'pesan' => 'Pesan diubah oleh non-partisipan',
            ])
            ->assertForbidden();

        // Hapus oleh orang lain -> 403
        $this->actingAs($this->nonPartisipanUser)
            ->delete(route('proyek.diskusi.hapus', [$this->proyekBerjalan, $pesanKlien]))
            ->assertForbidden();

        // Pemilik boleh menyunting
        $this->actingAs($this->klienUser)
            ->patch(route('proyek.diskusi.sunting', [$this->proyekBerjalan, $pesanKlien]), [
                'pesan' => 'Draft anggaran versi revisi 02',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('diskusi_proyek', [
            'id' => $pesanKlien->id,
            'pesan' => 'Draft anggaran versi revisi 02',
        ]);

        // Pemilik boleh menghapus
        $this->actingAs($this->klienUser)
            ->delete(route('proyek.diskusi.hapus', [$this->proyekBerjalan, $pesanKlien]))
            ->assertRedirect();

        $this->assertSoftDeleted('diskusi_proyek', ['id' => $pesanKlien->id]);
    }

    /** Penghapusan dicatat ke log_aktivitas dan balasan dipertahankan. */
    public function test_hapus_mencatat_log_aktivitas_dan_balasan_dipertahankan(): void
    {
        $induk = $this->buatPesan('Kotak induk untuk tambahan catatan penghapusan');
        $balasan = $this->buatPesan('Balasan aktif yang tetap harus tampil', ['parent_id' => $induk->id]);

        $this->actingAs($this->freelancerUser)
            ->delete(route('proyek.diskusi.hapus', [$this->proyekBerjalan, $induk]))
            ->assertRedirect();

        $this->assertSoftDeleted('diskusi_proyek', ['id' => $induk->id]);
        // Balasan dipertahankan (tidak ikut terhapus)
        $this->assertDatabaseHas('diskusi_proyek', [
            'id' => $balasan->id,
            'parent_id' => $induk->id,
        ]);
        $this->assertNull($balasan->fresh()->deleted_at);

        // Log aktivitas: data lama menyimpan isi asli
        $log = LogAktivitas::query()
            ->where('aksi', 'HAPUS_PESAN_DISKUSI')
            ->where('entitas_id', $induk->id)
            ->first();

        $this->assertNotNull($log);
        $this->assertSame($induk->pesan, $log->data_lama['pesan']);
        $this->assertSame($this->freelancerUser->id, $log->user_id);
    }

    /**
     * Koreksi PM #1: isi pesan terhapus TIDAK BOLEH ada di props Inertia mana pun.
     */
    public function test_isi_pesan_terhapus_tidak_ada_di_props_inertia(): void
    {
        // Marker unik agar kebocoran tidak mungkin terlewat
        $markerInduk = 'ISI_ASLI_INDUK_'.'RAHASIA_MARKA';
        $markerBalasanTerhapus = 'ISI_ASLI_BALASAN_TERHAPUS_RAHASIA_9922';

        $induk = $this->buatPesan($markerInduk);
        $balasanTerhapus = $this->buatPesan($markerBalasanTerhapus, ['parent_id' => $induk->id]);
        // Balasan aktif di bawah induk yang sama
        $this->buatPesan('Balasan aktif dua (tetap terlihat)', ['parent_id' => $induk->id]);

        $induk->delete();
        $balasanTerhapus->delete();

        $props = $this->actingAs($this->freelancerUser)
            ->get(route('proyek.show', $this->proyekBerjalan))
            ->assertOk()
            ->inertiaProps();

        $jsonProps = json_encode($props);

        $this->assertNotNull($jsonProps);
        // Tidak ada di props mana pun, termasuk di replies
        $this->assertStringNotContainsString($markerInduk, $jsonProps);
        $this->assertStringNotContainsString($markerBalasanTerhapus, $jsonProps);

        // Struktur placeholder pesan terhapus: is_deleted=true, tanpa kunci pesan
        $this->assertTrue($props['diskusi']['data'][0]['is_deleted']);
        $this->assertArrayNotHasKey('pesan', $props['diskusi']['data'][0]);
        $this->assertSame($induk->id, $props['diskusi']['data'][0]['id']);
        $this->assertFalse($props['diskusi']['data'][0]['can']['sunting']);

        // Balasan: 1 placeholder balasan terhapus + 1 balasan aktif tetap ada
        $replies = $props['diskusi']['data'][0]['replies'];
        $this->assertCount(2, $replies);
        $this->assertTrue($replies[0]['is_deleted']);
        $this->assertArrayNotHasKey('pesan', $replies[0]);
        $this->assertSame('Balasan aktif dua (tetap terlihat)', $replies[1]['pesan']);
    }

    /** Koreksi PM #2 balasan: induk terhapus tetap dimuat, balasan aktif tetap ada. */
    public function test_balasan_aktif_tetap_tampil_di_bawah_induk_terhapus(): void
    {
        $induk = $this->buatPesan('Induk yang akan dihapus dulu');
        $balasan = $this->buatPesan('Balasan aktif sepatutnya tetap terlihat', ['parent_id' => $induk->id]);

        $induk->delete();

        $props = $this->actingAs($this->klienUser)
            ->get(route('proyek.show', $this->proyekBerjalan))
            ->assertOk()
            ->inertiaProps();

        $this->assertTrue($props['diskusi']['data'][0]['is_deleted']);
        $this->assertCount(1, $props['diskusi']['data'][0]['replies']);
        $this->assertSame($balasan->id, $props['diskusi']['data'][0]['replies'][0]['id']);
        $this->assertSame('Balasan aktif sepatutnya tetap terlihat', $props['diskusi']['data'][0]['replies'][0]['pesan']);
        $this->assertFalse($props['diskusi']['data'][0]['replies'][0]['is_deleted']);
    }

    /** Balasan terhapus tetap tampil sebagai placeholder. */
    public function test_balasan_terhapus_tetap_tampil_sebagai_placeholder(): void
    {
        $induk = $this->buatPesan('Induk masih aktif');
        $balasan = $this->buatPesan('Balasan yang akan dihapus', ['parent_id' => $induk->id]);

        $balasan->delete();

        $props = $this->actingAs($this->klienUser)
            ->get(route('proyek.show', $this->proyekBerjalan))
            ->assertOk()
            ->inertiaProps();

        $replies = $props['diskusi']['data'][0]['replies'];
        $this->assertCount(1, $replies); // jangan disembunyikan
        $this->assertTrue($replies[0]['is_deleted']);
        $this->assertArrayNotHasKey('pesan', $replies[0]);
    }

    public function test_database_menolak_balasan_dengan_induk_dari_proyek_lain(): void
    {
        $induk = $this->buatPesan('Pesan utama');
        $balasan = $this->buatPesan('Balasan dari proyek yang sama', ['parent_id' => $induk->id]);

        $this->assertDatabaseHas('diskusi_proyek', [
            'id' => $balasan->id,
            'proyek_id' => $induk->proyek_id,
            'parent_id' => $induk->id,
        ]);

        $this->expectException(QueryException::class);
        $this->expectExceptionMessageMatches('/SQLSTATE\[23503\]|FOREIGN KEY constraint failed/');

        DB::transaction(fn () => $this->buatPesan('Balasan lintas proyek', [
            'proyek_id' => $this->proyekLain->id,
            'parent_id' => $induk->id,
        ]));
    }

    /** Koreksi PM #3: pesan milik proyek lain = 404 (binding terscope). */
    public function test_pesan_milik_proyek_lain_mendapatkan_404(): void
    {
        $pesan = $this->buatPesan('Balasan ini milik proyek utama', ['proyek_id' => $this->proyekLain->id]);

        $resBalas = $this->actingAs($this->klienUser)
            ->post(route('proyek.diskusi.balas', [$this->proyekBerjalan, $pesan]), ['pesan' => 'x']);
        $resSunting = $this->actingAs($this->klienUser)
            ->patch(route('proyek.diskusi.sunting', [$this->proyekBerjalan, $pesan]), ['pesan' => 'x']);
        $resHapus = $this->actingAs($this->klienUser)
            ->delete(route('proyek.diskusi.hapus', [$this->proyekBerjalan, $pesan]));

        $resBalas->assertNotFound();
        $resSunting->assertNotFound();
        $resHapus->assertNotFound();
    }

    /** UC-25 1a: proyek bukan Berjalan -> read-only (baca boleh, tulis ditolak). */
    public function test_proyek_bukan_berjalan_read_only(): void
    {
        $induk = $this->buatPesan('Pesan di proyek belum didanai', ['proyek_id' => $this->proyekNonBerjalan->id]);

        // Baca boleh: props tetap tersaji
        $props = $this->actingAs($this->freelancerUser)
            ->get(route('proyek.show', $this->proyekNonBerjalan))
            ->assertOk()
            ->inertiaProps();

        $this->assertCount(1, $props['diskusi']['data']);
        $this->assertSame('Pesan di proyek belum didanai', $props['diskusi']['data'][0]['pesan']);
        $this->assertFalse($props['diskusi']['can']['kirim']);

        // Tulis ditolak
        $this->actingAs($this->klienUser)
            ->post(route('proyek.diskusi.kirim', $this->proyekNonBerjalan), ['pesan' => 'w'])
            ->assertForbidden();

        $this->actingAs($this->freelancerUser)
            ->post(route('proyek.diskusi.balas', [$this->proyekNonBerjalan, $induk]), ['pesan' => 'w'])
            ->assertForbidden();

        $this->actingAs($this->klienUser)
            ->patch(route('proyek.diskusi.sunting', [$this->proyekNonBerjalan, $induk]), ['pesan' => 'w'])
            ->assertForbidden();

        $this->actingAs($this->klienUser)
            ->delete(route('proyek.diskusi.hapus', [$this->proyekNonBerjalan, $induk]))
            ->assertForbidden();
    }

    /** Non-partisipan (user_id valid, profil bukan pemilik proyek) -> 403. */
    public function test_non_partisipan_ditolak_403(): void
    {
        $induk = $this->buatPesan('Pesan antar partisipan saja');

        // Baca workspace -> 403 (ProyekPolicy.view)
        $this->actingAs($this->nonPartisipanUser)
            ->get(route('proyek.show', $this->proyekBerjalan))
            ->assertForbidden();

        // Tulis -> 403
        $this->actingAs($this->nonPartisipanUser)
            ->post(route('proyek.diskusi.kirim', $this->proyekBerjalan), ['pesan' => 'pesan dari non-partisipan'])
            ->assertForbidden();

        $this->actingAs($this->nonPartisipanUser)
            ->post(route('proyek.diskusi.balas', [$this->proyekBerjalan, $induk]), ['pesan' => 'balasan dari non-partisipan'])
            ->assertForbidden();

        $this->assertDatabaseCount('diskusi_proyek', 1);
    }

    public function test_admin_mendapat_props_diskusi_kosong_dan_ditolak_dari_semua_aksi(): void
    {
        $admin = User::factory()->create(['role' => Role::ADMIN]);
        $pesan = $this->buatPesan('Isi diskusi rahasia untuk partisipan');

        $props = $this->actingAs($admin)
            ->get(route('proyek.show', $this->proyekBerjalan))
            ->assertOk()
            ->inertiaProps();

        $jsonProps = json_encode($props);

        $this->assertNotNull($jsonProps);
        $this->assertStringNotContainsString('Isi diskusi rahasia untuk partisipan', $jsonProps);
        $this->assertSame([], $props['diskusi']['data']);
        $this->assertFalse($props['diskusi']['can']['kirim']);

        $this->actingAs($admin)
            ->post(route('proyek.diskusi.kirim', $this->proyekBerjalan), ['pesan' => 'pesan admin'])
            ->assertForbidden();

        $this->actingAs($admin)
            ->post(route('proyek.diskusi.balas', [$this->proyekBerjalan, $pesan]), ['pesan' => 'balasan admin'])
            ->assertForbidden();

        $this->actingAs($admin)
            ->patch(route('proyek.diskusi.sunting', [$this->proyekBerjalan, $pesan]), ['pesan' => 'sunting admin'])
            ->assertForbidden();

        $this->actingAs($admin)
            ->delete(route('proyek.diskusi.hapus', [$this->proyekBerjalan, $pesan]))
            ->assertForbidden();
    }

    /** ASUMSI TIM: "diubah" dari updated_at > created_at. */
    public function test_pesan_baru_belum_diubah_dan_setelah_disunting_berstatus_diubah(): void
    {
        Carbon::setTestNow('2026-11-01 10:00:00');

        try {
            // Kirim saat waktu beku: created_at == updated_at
            $this->actingAs($this->freelancerUser)
                ->post(route('proyek.diskusi.kirim', $this->proyekBerjalan), ['pesan' => 'Pesan pertama'])
                ->assertRedirect();

            $pesan = DiskusiProyek::query()->where('pesan', 'Pesan pertama')->firstOrFail();
            $this->assertSame($pesan->created_at->format('Y-m-d H:i:s'), $pesan->updated_at->format('Y-m-d H:i:s'));

            $propsSebelum = $this->actingAs($this->freelancerUser)
                ->get(route('proyek.show', $this->proyekBerjalan))
                ->inertiaProps();

            $this->assertFalse($propsSebelum['diskusi']['data'][0]['diubah']);

            Carbon::setTestNow('2026-11-01 10:05:00');

            $this->actingAs($this->freelancerUser)
                ->patch(route('proyek.diskusi.sunting', [$this->proyekBerjalan, $pesan]), [
                    'pesan' => 'Pesan pertama (revisi)',
                ])
                ->assertRedirect();

            $propsSesudah = $this->actingAs($this->freelancerUser)
                ->get(route('proyek.show', $this->proyekBerjalan))
                ->inertiaProps();

            $this->assertSame('Pesan pertama (revisi)', $propsSesudah['diskusi']['data'][0]['pesan']);
            $this->assertTrue($propsSesudah['diskusi']['data'][0]['diubah']);
        } finally {
            Carbon::setTestNow();
        }
    }

    /** Tanpa N+1: jumlah query tetap terbatas walaupun banyak pesan. */
    public function test_daftar_diskusi_tanpa_n_plus_one(): void
    {
        for ($i = 1; $i <= 5; $i++) {
            $induk = $this->buatPesan('Induk grup '.$i);
            for ($j = 1; $j <= 3; $j++) {
                $this->buatPesan('Balasan '.$i.'-'.$j, ['parent_id' => $induk->id]);
            }
        }

        DB::enableQueryLog();

        $this->actingAs($this->klienUser)
            ->get(route('proyek.show', $this->proyekBerjalan))
            ->assertOk();

        $queryLog = DB::getQueryLog();
        DB::disableQueryLog();

        $jumlahQuery = count($queryLog);

        // 5 induk + 15 balasan. Jika ada N+1, jumlah query akan tumbuh linear.
        $this->assertLessThanOrEqual(20, $jumlahQuery, 'Jumlah query terlalu besar, dicurigai N+1.');
    }

    /** Paginasi daftar: 11 pesan tingkat atas -> meta.last_page > 1. */
    public function test_daftar_dipaginasi(): void
    {
        for ($i = 1; $i <= 11; $i++) {
            $this->buatPesan('Pesan ke-'.str_pad((string) $i, 3, '0', STR_PAD_LEFT));
        }

        $props = $this->actingAs($this->klienUser)
            ->get(route('proyek.show', $this->proyekBerjalan))
            ->inertiaProps();

        $this->assertCount(10, $props['diskusi']['data']);
        $this->assertSame(11, $props['diskusi']['meta']['total']);
        $this->assertSame(2, $props['diskusi']['meta']['last_page']);

        // Halaman 2 via query param `page` (bawaan paginate())
        $propsPage2 = $this->actingAs($this->klienUser)
            ->get(route('proyek.show', $this->proyekBerjalan).'?page=2')
            ->inertiaProps();

        $this->assertCount(1, $propsPage2['diskusi']['data']);
        $this->assertSame('Pesan ke-011', $propsPage2['diskusi']['data'][0]['pesan']);
    }

    /** Helper: buat pesan (atau balasan) langsung lewat model. */
    private function buatPesan(string $pesan, array $tambahan = []): DiskusiProyek
    {
        $defaults = [
            'proyek_id' => $this->proyekBerjalan->id,
            'user_id' => $this->freelancerUser->id,
            'parent_id' => null,
            'pesan' => $pesan,
        ];

        return DiskusiProyek::create(array_merge($defaults, $tambahan));
    }
}
