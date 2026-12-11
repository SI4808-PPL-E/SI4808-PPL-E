<?php

declare(strict_types=1);

namespace Tests\Feature\Modul2;

use App\Models\User;
use App\Modules\Konfigurasi\Models\JenisDokumen;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Services\LogAktivitasService;
use App\Modules\Verifikasi\Enums\JalurVerifikasi;
use App\Modules\Verifikasi\Enums\StatusPengajuan;
use App\Modules\Verifikasi\Models\DokumenVerifikasi;
use App\Modules\Verifikasi\Models\PengajuanVerifikasi;
use App\Modules\Verifikasi\Services\VerifikasiService;
use Database\Seeders\JenisDokumenSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use RuntimeException;
use Tests\TestCase;

class AjukanVerifikasiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');

        app(JenisDokumenSeeder::class)->run();
    }

    private function freelancer(array $atributProfil = []): array
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);

        $profil = FreelancerProfile::query()->create(array_merge([
            'user_id' => $user->id,
            'bio' => 'Profil uji pengajuan verifikasi.',
            'jalur_verifikasi' => null,
            'status_verifikasi' => 'Belum Terverifikasi',
            'total_bulan_pengalaman' => 0,
        ], $atributProfil));

        return [$user, $profil];
    }

    public function test_halaman_verifikasi_dapat_diakses_freelancer(): void
    {
        [$user] = $this->freelancer();

        $this->actingAs($user)
            ->get(route('verifikasi.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('verifikasi/index')
                ->has('persyaratan.akademik')
                ->has('persyaratan.profesional')
                ->where('bisa_mengajukan', true));
    }

    public function test_pengajuan_berhasil_dengan_satu_dokumen_per_kelompok(): void
    {
        [$user, $profil] = $this->freelancer();
        $ktm = JenisDokumen::query()->where('nama', 'KTM')->firstOrFail();

        $this->actingAs($user)
            ->post(route('verifikasi.store'), [
                'jalur' => 'akademik',
                'dokumen' => [
                    (string) $ktm->id => UploadedFile::fake()->create('ktm.pdf', 150, 'application/pdf'),
                ],
            ])
            ->assertRedirect(route('verifikasi.index'));

        $pengajuan = PengajuanVerifikasi::query()->sole();

        $this->assertSame(JalurVerifikasi::AKADEMIK, $pengajuan->jalur);
        $this->assertSame(StatusPengajuan::PENDING, $pengajuan->status);
        $this->assertSame($profil->id, $pengajuan->freelancer_profile_id);

        $dokumen = DokumenVerifikasi::query()->sole();
        $this->assertSame($ktm->id, $dokumen->jenis_dokumen_id);
        $this->assertTrue(Storage::disk('local')->exists($dokumen->file_path));

        $this->assertSame('akademik', $profil->refresh()->jalur_verifikasi);
    }

    public function test_pengajuan_membersihkan_berkas_jika_transaksi_audit_gagal(): void
    {
        [$user] = $this->freelancer();
        $ktm = JenisDokumen::query()->where('nama', 'KTM')->firstOrFail();

        $this->mock(LogAktivitasService::class, function ($mock): void {
            $mock->shouldReceive('catat')
                ->once()
                ->andThrow(new RuntimeException('Audit tidak tersedia.'));
        });

        try {
            app(VerifikasiService::class)->ajukan(
                $user,
                'akademik',
                [
                    (string) $ktm->id => UploadedFile::fake()->create('ktm.pdf', 150, 'application/pdf'),
                ]
            );
            $this->fail('Expected the audit transaction to fail.');
        } catch (RuntimeException $exception) {
            $this->assertSame('Audit tidak tersedia.', $exception->getMessage());
        }

        $this->assertSame(0, PengajuanVerifikasi::query()->count());
        $this->assertSame(0, DokumenVerifikasi::query()->count());
        $this->assertSame(0, DB::table('private_file_deletions')->count());
        $this->assertSame([], Storage::disk('local')->allFiles());
    }

    public function test_pengajuan_jalur_profesional_dapat_memakai_portofolio_awal_saja(): void
    {
        [$user, $profil] = $this->freelancer();
        $portofolioAwal = JenisDokumen::query()->where('nama', 'Portofolio awal')->firstOrFail();

        $this->actingAs($user)
            ->post(route('verifikasi.store'), [
                'jalur' => 'profesional',
                'dokumen' => [
                    (string) $portofolioAwal->id => UploadedFile::fake()->create('karya-awal.pdf', 150, 'application/pdf'),
                ],
            ])
            ->assertRedirect(route('verifikasi.index'));

        $pengajuan = PengajuanVerifikasi::query()->sole();

        $this->assertSame(JalurVerifikasi::PROFESIONAL, $pengajuan->jalur);
        $this->assertSame(StatusPengajuan::PENDING, $pengajuan->status);
        $this->assertSame($profil->id, $pengajuan->freelancer_profile_id);
        $this->assertSame($portofolioAwal->id, DokumenVerifikasi::query()->sole()->jenis_dokumen_id);
    }

    public function test_pengajuan_kedua_ditolak_selama_pending(): void
    {
        [$user, $profil] = $this->freelancer();
        $ktm = JenisDokumen::query()->where('nama', 'KTM')->firstOrFail();

        $payload = [
            'jalur' => 'akademik',
            'dokumen' => [
                (string) $ktm->id => UploadedFile::fake()->create('ktm.pdf', 150, 'application/pdf'),
            ],
        ];

        $this->actingAs($user)->post(route('verifikasi.store'), $payload)->assertRedirect();

        $this->actingAs($user)
            ->post(route('verifikasi.store'), $payload)
            ->assertSessionHasErrors('jalur');

        $this->assertSame(1, PengajuanVerifikasi::query()->count());
    }

    public function test_pengajuan_ditolak_bila_kelompok_kosong(): void
    {
        [$user] = $this->freelancer();

        $this->actingAs($user)
            ->post(route('verifikasi.store'), [
                'jalur' => 'profesional',
                'dokumen' => [],
            ])
            ->assertSessionHasErrors(['dokumen']);

        $this->assertSame(0, PengajuanVerifikasi::query()->count());
    }

    public function test_pengajuan_menolak_dokumen_nonaktif_dan_dari_jalur_lain(): void
    {
        [$user] = $this->freelancer();
        $ktm = JenisDokumen::query()->where('nama', 'KTM')->firstOrFail();
        $sertifikatBootcamp = JenisDokumen::query()->where('nama', 'Sertifikat bootcamp')->firstOrFail();

        $this->actingAs($user)
            ->post(route('verifikasi.store'), [
                'jalur' => 'akademik',
                'dokumen' => [
                    (string) $sertifikatBootcamp->id => UploadedFile::fake()->create('bootcamp.pdf', 150, 'application/pdf'),
                ],
            ])
            ->assertSessionHasErrors('dokumen');

        $ktm->update(['aktif' => false]);

        $this->actingAs($user)
            ->post(route('verifikasi.store'), [
                'jalur' => 'akademik',
                'dokumen' => [
                    (string) $ktm->id => UploadedFile::fake()->create('ktm.pdf', 150, 'application/pdf'),
                ],
            ])
            ->assertSessionHasErrors('dokumen');

        $this->assertSame(0, PengajuanVerifikasi::query()->count());
    }

    public function test_dokumen_wajib_individual_tetap_dipersyaratkan_bersama_kelompok_alternatif(): void
    {
        [$user] = $this->freelancer();
        $ktm = JenisDokumen::query()->where('nama', 'KTM')->firstOrFail();
        $suratPernyataan = JenisDokumen::query()->create([
            'nama' => 'Surat pernyataan',
            'jalur' => 'akademik',
            'wajib' => true,
            'kelompok_alternatif' => null,
            'aktif' => true,
        ]);

        $this->actingAs($user)
            ->post(route('verifikasi.store'), [
                'jalur' => 'akademik',
                'dokumen' => [
                    (string) $ktm->id => UploadedFile::fake()->create('ktm.pdf', 150, 'application/pdf'),
                ],
            ])
            ->assertSessionHasErrors(["dokumen.{$suratPernyataan->id}"]);

        $this->actingAs($user)
            ->post(route('verifikasi.store'), [
                'jalur' => 'akademik',
                'dokumen' => [
                    (string) $ktm->id => UploadedFile::fake()->create('ktm.pdf', 150, 'application/pdf'),
                    (string) $suratPernyataan->id => UploadedFile::fake()->create('pernyataan.pdf', 150, 'application/pdf'),
                ],
            ])
            ->assertRedirect(route('verifikasi.index'));

        $this->assertSame(2, DokumenVerifikasi::query()->count());
    }

    public function test_berkas_dengan_format_salah_ditolak(): void
    {
        [$user] = $this->freelancer();
        $ktm = JenisDokumen::query()->where('nama', 'KTM')->firstOrFail();

        $this->actingAs($user)
            ->post(route('verifikasi.store'), [
                'jalur' => 'akademik',
                'dokumen' => [
                    (string) $ktm->id => UploadedFile::fake()->create('ktm.exe', 100, 'application/x-msdownload'),
                ],
            ])
            ->assertSessionHasErrors(["dokumen.{$ktm->id}"]);
    }

    public function test_berkas_lebih_dari_lima_megabyte_ditolak(): void
    {
        [$user] = $this->freelancer();
        $ktm = JenisDokumen::query()->where('nama', 'KTM')->firstOrFail();

        $this->actingAs($user)
            ->post(route('verifikasi.store'), [
                'jalur' => 'akademik',
                'dokumen' => [
                    (string) $ktm->id => UploadedFile::fake()->create('ktm.pdf', 5121, 'application/pdf'),
                ],
            ])
            ->assertSessionHasErrors(["dokumen.{$ktm->id}"]);

        $this->assertSame(0, PengajuanVerifikasi::query()->count());
    }

    public function test_pembatalan_pengajuan_pending(): void
    {
        [$user, $profil] = $this->freelancer();
        $ktm = JenisDokumen::query()->where('nama', 'KTM')->firstOrFail();

        $this->actingAs($user)->post(route('verifikasi.store'), [
            'jalur' => 'akademik',
            'dokumen' => [
                (string) $ktm->id => UploadedFile::fake()->create('ktm.pdf', 150, 'application/pdf'),
            ],
        ]);

        $pengajuan = PengajuanVerifikasi::query()->sole();
        $dokumen = DokumenVerifikasi::query()->sole();

        $this->actingAs($user)
            ->post(route('verifikasi.batal'))
            ->assertRedirect();

        $this->assertSame(StatusPengajuan::DIBATALKAN, $pengajuan->refresh()->status);
        $this->assertTrue(Storage::disk('local')->exists($dokumen->file_path));

        $this->actingAs($user)
            ->get(route('verifikasi.index'))
            ->assertInertia(fn (Assert $page) => $page->where('bisa_mengajukan', true));
    }

    public function test_pengajuan_approved_tidak_dapat_dibuat_ulang(): void
    {
        [$user] = $this->freelancer(['status_verifikasi' => 'Approved']);
        $ktm = JenisDokumen::query()->where('nama', 'KTM')->firstOrFail();

        $this->actingAs($user)
            ->get(route('verifikasi.index'))
            ->assertInertia(fn (Assert $page) => $page->where('bisa_mengajukan', false));

        $this->actingAs($user)
            ->post(route('verifikasi.store'), [
                'jalur' => 'akademik',
                'dokumen' => [
                    (string) $ktm->id => UploadedFile::fake()->create('ktm.pdf', 150, 'application/pdf'),
                ],
            ])
            ->assertSessionHasErrors('jalur');
    }

    public function test_peran_non_freelancer_ditolak(): void
    {
        $klien = User::factory()->create(['role' => Role::KLIEN]);
        $admin = User::factory()->admin()->create();

        foreach ([$klien, $admin] as $user) {
            $this->actingAs($user)->get(route('verifikasi.index'))->assertForbidden();
            $this->actingAs($user)->post(route('verifikasi.store'), [
                'jalur' => 'akademik',
                'dokumen' => [],
            ])->assertForbidden();
            $this->actingAs($user)->post(route('verifikasi.batal'))->assertForbidden();
        }
    }
}
