<?php

declare(strict_types=1);

namespace Tests\Feature\Modul2;

use App\Models\User;
use App\Modules\Konfigurasi\Models\JenisDokumen;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\TingkatPengalaman;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\LogAktivitas;
use App\Modules\Verifikasi\Enums\JalurVerifikasi;
use App\Modules\Verifikasi\Enums\StatusPengajuan;
use App\Modules\Verifikasi\Models\DokumenVerifikasi;
use App\Modules\Verifikasi\Models\PengajuanVerifikasi;
use Database\Seeders\JenisDokumenSeeder;
use Database\Seeders\PengaturanSistemSeeder;
use Database\Seeders\TingkatPengalamanSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TinjauVerifikasiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');

        app(TingkatPengalamanSeeder::class)->run();
        app(PengaturanSistemSeeder::class)->run();
        app(JenisDokumenSeeder::class)->run();
    }

    private function admin(): User
    {
        return User::factory()->admin()->create();
    }

    /**
     * @return array{0:User,1:FreelancerProfile,2:PengajuanVerifikasi}
     */
    private function buatPengajuan(
        int $totalBulan = 8,
        StatusPengajuan $status = StatusPengajuan::PENDING,
        ?string $alasan = null
    ): array {
        $user = User::factory()->create(['role' => Role::FREELANCER]);

        $profil = FreelancerProfile::query()->create([
            'user_id' => $user->id,
            'bio' => 'Profil uji tinjau verifikasi.',
            'jalur_verifikasi' => JalurVerifikasi::AKADEMIK->value,
            'status_verifikasi' => $status === StatusPengajuan::REJECTED ? 'Rejected' : 'Belum Terverifikasi',
            'total_bulan_pengalaman' => $totalBulan,
            'reviewed_at' => $status === StatusPengajuan::PENDING ? null : now()->subDay(),
        ]);

        $pengajuan = PengajuanVerifikasi::query()->create([
            'freelancer_profile_id' => $profil->id,
            'jalur' => JalurVerifikasi::AKADEMIK,
            'status' => $status,
            'alasan_penolakan' => $alasan,
            'waktu_tinjau' => $status === StatusPengajuan::PENDING ? null : now()->subDay(),
        ]);

        return [$user, $profil, $pengajuan];
    }

    private function tingkat(string $nama): TingkatPengalaman
    {
        return TingkatPengalaman::query()->where('nama', $nama)->sole();
    }

    public function test_tamu_diarahkan_ke_login(): void
    {
        $this->get(route('admin.verifikasi.index'))->assertRedirect(route('login'));
    }

    public function test_freelancer_dan_klien_tidak_dapat_mengakses_tinjau_verifikasi(): void
    {
        [, , $pengajuan] = $this->buatPengajuan();

        foreach ([Role::FREELANCER, Role::KLIEN] as $role) {
            $user = User::factory()->create(['role' => $role]);

            $this->actingAs($user)->get(route('admin.verifikasi.index'))->assertForbidden();

            $this->actingAs($user)
                ->post(route('admin.verifikasi.setujui', $pengajuan->id), [
                    'tingkat_id' => $this->tingkat('Pemula')->id,
                ])
                ->assertForbidden();
        }

        $this->assertDatabaseHas('pengajuan_verifikasi', [
            'id' => $pengajuan->id,
            'status' => StatusPengajuan::PENDING->value,
        ]);
    }

    public function test_antrean_menampilkan_pengajuan_pending_lebih_dulu_dengan_ringkasan_status(): void
    {
        $this->buatPengajuan(status: StatusPengajuan::APPROVED);
        [, , $pending] = $this->buatPengajuan();

        $this->actingAs($this->admin())
            ->get(route('admin.verifikasi.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/verifikasi/index')
                ->has('pengajuan.data', 2)
                ->where('pengajuan.data.0.id', $pending->id)
                ->where('pengajuan.data.0.status', StatusPengajuan::PENDING->value)
                ->where('ringkasan.Pending', 1)
                ->where('ringkasan.Approved', 1)
                ->where('filter.status', null)
            );
    }

    public function test_detail_menampilkan_profil_dokumen_riwayat_dan_daftar_tingkat(): void
    {
        [, , $pengajuan] = $this->buatPengajuan();
        $jenis = JenisDokumen::query()->where('nama', 'KTM')->sole();

        Storage::disk('local')->put('verifikasi/ktm.pdf', '%PDF-1.4 demo');

        DokumenVerifikasi::query()->create([
            'pengajuan_verifikasi_id' => $pengajuan->id,
            'jenis_dokumen_id' => $jenis->id,
            'file_path' => 'verifikasi/ktm.pdf',
            'kedaluwarsa' => now()->addYear()->toDateString(),
        ]);

        $this->actingAs($this->admin())
            ->get(route('admin.verifikasi.show', $pengajuan->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/verifikasi/show')
                ->where('pengajuan.id', $pengajuan->id)
                ->where('freelancer.total_bulan_pengalaman', 8)
                ->has('dokumen', 1)
                ->where('dokumen.0.ada_berkas', true)
                ->has('riwayat', 0)
                ->has('tingkat', 3)
            );
    }

    public function test_admin_menyetujui_pengajuan_dan_menetapkan_tingkat_sesuai_rentang(): void
    {
        $admin = $this->admin();
        [, $profil, $pengajuan] = $this->buatPengajuan(totalBulan: 8);
        $pemula = $this->tingkat('Pemula');

        $this->actingAs($admin)
            ->post(route('admin.verifikasi.setujui', $pengajuan->id), ['tingkat_id' => $pemula->id])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $pengajuan->refresh();
        $profil->refresh();

        $this->assertSame(StatusPengajuan::APPROVED, $pengajuan->status);
        $this->assertSame($admin->id, $pengajuan->reviewed_by);
        $this->assertNotNull($pengajuan->waktu_tinjau);
        $this->assertSame('Approved', $profil->status_verifikasi);
        $this->assertSame($pemula->id, $profil->tingkat_id);
        $this->assertNotNull($profil->reviewed_at);

        $logPengajuan = LogAktivitas::query()->where('aksi', 'SETUJUI_VERIFIKASI')->sole();
        $this->assertSame(PengajuanVerifikasi::class, $logPengajuan->entitas_tipe);
        $this->assertSame(StatusPengajuan::PENDING->value, $logPengajuan->data_lama['status']);
        $this->assertSame(StatusPengajuan::APPROVED->value, $logPengajuan->data_baru['status']);

        $logTingkat = LogAktivitas::query()->where('aksi', 'TETAPKAN_TINGKAT')->sole();
        $this->assertNull($logTingkat->data_lama['tingkat_id']);
        $this->assertSame($pemula->id, $logTingkat->data_baru['tingkat_id']);
        $this->assertSame('Approved', $logTingkat->data_baru['status_verifikasi']);
    }

    public function test_tingkat_di_luar_rentang_pengalaman_ditolak(): void
    {
        [, $profil, $pengajuan] = $this->buatPengajuan(totalBulan: 8);

        $this->actingAs($this->admin())
            ->post(route('admin.verifikasi.setujui', $pengajuan->id), [
                'tingkat_id' => $this->tingkat('Lanjutan')->id,
            ])
            ->assertSessionHasErrors('tingkat_id');

        $this->assertSame(StatusPengajuan::PENDING, $pengajuan->refresh()->status);
        $this->assertNull($profil->refresh()->tingkat_id);
        $this->assertDatabaseMissing('log_aktivitas', ['aksi' => 'SETUJUI_VERIFIKASI']);
    }

    public function test_pengajuan_yang_sudah_diputuskan_tidak_dapat_ditinjau_ulang(): void
    {
        [, , $pengajuan] = $this->buatPengajuan();
        $pemula = $this->tingkat('Pemula');

        $this->actingAs($this->admin())
            ->post(route('admin.verifikasi.setujui', $pengajuan->id), ['tingkat_id' => $pemula->id])
            ->assertSessionHasNoErrors();

        $this->actingAs($this->admin())
            ->post(route('admin.verifikasi.tolak', $pengajuan->id), [
                'alasan' => 'Dokumen tidak terbaca dan perlu diunggah ulang.',
            ])
            ->assertSessionHasErrors('status');

        $this->assertSame(StatusPengajuan::APPROVED, $pengajuan->refresh()->status);
    }

    public function test_penolakan_wajib_alasan_minimal_sepuluh_karakter(): void
    {
        [, $profil, $pengajuan] = $this->buatPengajuan();

        $this->actingAs($this->admin())
            ->post(route('admin.verifikasi.tolak', $pengajuan->id), ['alasan' => 'pendek'])
            ->assertSessionHasErrors('alasan');

        $this->assertSame(StatusPengajuan::PENDING, $pengajuan->refresh()->status);

        $alasan = 'Foto KTM buram sehingga data tidak dapat dibaca. Mohon unggah ulang.';

        $this->actingAs($this->admin())
            ->post(route('admin.verifikasi.tolak', $pengajuan->id), ['alasan' => $alasan])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $this->assertSame(StatusPengajuan::REJECTED, $pengajuan->refresh()->status);
        $this->assertSame($alasan, $pengajuan->alasan_penolakan);
        $this->assertSame('Rejected', $profil->refresh()->status_verifikasi);

        $log = LogAktivitas::query()->where('aksi', 'TOLAK_VERIFIKASI')->sole();
        $this->assertSame($alasan, $log->data_baru['alasan_penolakan']);
    }

    public function test_perubahan_tingkat_hanya_berlaku_untuk_pengajuan_disetujui_dan_diaudit(): void
    {
        [, $profil, $pengajuan] = $this->buatPengajuan(totalBulan: 8);

        $this->actingAs($this->admin())
            ->put(route('admin.verifikasi.tingkat', $pengajuan->id), [
                'tingkat_id' => $this->tingkat('Pemula')->id,
            ])
            ->assertSessionHasErrors('tingkat_id');

        $this->actingAs($this->admin())
            ->post(route('admin.verifikasi.setujui', $pengajuan->id), [
                'tingkat_id' => $this->tingkat('Pemula')->id,
            ])
            ->assertSessionHasNoErrors();

        // Data pengalaman dikoreksi pemilik profil sebelum Admin menyesuaikan tingkat.
        $profil->update(['total_bulan_pengalaman' => 15]);
        $menengah = $this->tingkat('Menengah');

        $this->actingAs($this->admin())
            ->put(route('admin.verifikasi.tingkat', $pengajuan->id), ['tingkat_id' => $menengah->id])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $this->assertSame($menengah->id, $profil->refresh()->tingkat_id);

        $log = LogAktivitas::query()->where('aksi', 'UBAH_TINGKAT_PROFIL')->sole();
        $this->assertSame($this->tingkat('Pemula')->id, $log->data_lama['tingkat_id']);
        $this->assertSame($menengah->id, $log->data_baru['tingkat_id']);
    }
}
