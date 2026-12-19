<?php

declare(strict_types=1);

namespace Tests\Feature\Modul2;

use App\Models\User;
use App\Modules\Keahlian\Services\ProfilKeahlianCvService;
use App\Modules\Konfigurasi\Models\Keahlian;
use App\Modules\Lowongan\Models\KategoriKeahlian;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\LogAktivitas;
use App\Modules\Shared\Services\LogAktivitasService;
use App\Modules\Shared\Services\PrivateFileCleanupService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Assert;
use Mockery;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Tests\TestCase;

class ProfilKeahlianCvTest extends TestCase
{
    use RefreshDatabase;

    private function freelancer(): array
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        $profile = FreelancerProfile::query()->create(['user_id' => $user->id]);

        return [$user, $profile];
    }

    public function test_freelancer_dapat_memilih_skill_aktif_dan_perubahannya_dicatat(): void
    {
        [$freelancer, $profile] = $this->freelancer();
        $backend = Keahlian::query()->create(['nama' => 'Backend Laravel']);
        $design = Keahlian::query()->create(['nama' => 'Product Design']);

        $this->actingAs($freelancer)
            ->put(route('freelancer-profile.keahlian-cv.skills.update'), [
                'keahlian_ids' => [$backend->id, $design->id],
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $this->assertDatabaseCount('freelancer_keahlian', 2);
        $this->assertDatabaseHas('log_aktivitas', [
            'aksi' => 'UBAH_SKILL_PROFIL',
            'entitas_tipe' => FreelancerProfile::class,
            'entitas_id' => $profile->id,
        ]);
    }

    public function test_pemilihan_skill_dibatasi_lima_belas_dan_menolak_skill_nonaktif_baru(): void
    {
        [$freelancer] = $this->freelancer();
        $skills = collect(range(1, 16))
            ->map(fn (int $number): Keahlian => Keahlian::query()->create(['nama' => "Skill {$number}"]));

        $this->actingAs($freelancer)
            ->put(route('freelancer-profile.keahlian-cv.skills.update'), [
                'keahlian_ids' => $skills->pluck('id')->all(),
            ])
            ->assertSessionHasErrors('keahlian_ids');

        $inactive = $skills->firstOrFail();
        $inactive->update(['aktif' => false]);

        $this->actingAs($freelancer)
            ->put(route('freelancer-profile.keahlian-cv.skills.update'), [
                'keahlian_ids' => [$inactive->id],
            ])
            ->assertSessionHasErrors('keahlian_ids');

        $this->assertDatabaseCount('freelancer_keahlian', 0);
    }

    public function test_service_menormalisasi_daftar_skill_agar_tidak_menyimpan_duplikat(): void
    {
        [$freelancer, $profile] = $this->freelancer();
        $backend = Keahlian::query()->create(['nama' => 'Backend Laravel']);
        $frontend = Keahlian::query()->create(['nama' => 'Frontend React']);

        app(ProfilKeahlianCvService::class)->perbaruiKeahlian(
            $freelancer,
            $profile,
            [$frontend->id, $backend->id, $frontend->id, $backend->id]
        );

        $selectedIds = DB::table('freelancer_keahlian')
            ->where('freelancer_profile_id', $profile->id)
            ->orderBy('keahlian_id')
            ->pluck('keahlian_id')
            ->map(static fn (int|string $id): int => (int) $id)
            ->all();

        $this->assertSame([$backend->id, $frontend->id], $selectedIds);
        $this->assertDatabaseCount('freelancer_keahlian', 2);
    }

    public function test_service_menolak_skill_lebih_dari_lima_belas_tanpa_mengubah_profil(): void
    {
        [$freelancer, $profile] = $this->freelancer();
        $skillIds = collect(range(1, 16))
            ->map(fn (int $number): Keahlian => Keahlian::query()->create(['nama' => "Skill {$number}"]))
            ->pluck('id')
            ->all();

        try {
            app(ProfilKeahlianCvService::class)->perbaruiKeahlian($freelancer, $profile, $skillIds);
            $this->fail('Service seharusnya menolak lebih dari 15 skill.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('keahlian_ids', $exception->errors());
        }

        $this->assertDatabaseCount('freelancer_keahlian', 0);
    }

    public function test_freelancer_dapat_mempertahankan_skill_nonaktif_yang_sudah_dipilih(): void
    {
        [$freelancer, $profile] = $this->freelancer();
        $inactive = Keahlian::query()->create(['nama' => 'Legacy Skill', 'aktif' => false]);
        $active = Keahlian::query()->create(['nama' => 'Current Skill']);
        $profile->keahlian()->attach($inactive);

        $this->actingAs($freelancer)
            ->put(route('freelancer-profile.keahlian-cv.skills.update'), [
                'keahlian_ids' => [$inactive->id, $active->id],
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $this->assertDatabaseHas('freelancer_keahlian', [
            'freelancer_profile_id' => $profile->id,
            'keahlian_id' => $inactive->id,
        ]);
        $this->assertDatabaseHas('freelancer_keahlian', [
            'freelancer_profile_id' => $profile->id,
            'keahlian_id' => $active->id,
        ]);
    }

    public function test_freelancer_dapat_mengosongkan_semua_skill(): void
    {
        [$freelancer, $profile] = $this->freelancer();
        $skill = Keahlian::query()->create(['nama' => 'Skill yang dilepas']);
        $profile->keahlian()->attach($skill);

        $this->actingAs($freelancer)
            ->put(route('freelancer-profile.keahlian-cv.skills.update'), ['keahlian_ids' => []])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $this->assertDatabaseCount('freelancer_keahlian', 0);
    }

    public function test_service_menolak_id_skill_tidak_valid_sebelum_mengubah_profil(): void
    {
        [$freelancer, $profile] = $this->freelancer();

        foreach ([[0], [-1], ['invalid'], [999999999999999999999999]] as $invalidIds) {
            try {
                app(ProfilKeahlianCvService::class)->perbaruiKeahlian($freelancer, $profile, $invalidIds);
                $this->fail('Service seharusnya menolak ID skill tidak valid.');
            } catch (ValidationException $exception) {
                $this->assertArrayHasKey('keahlian_ids', $exception->errors());
            }
        }

        $this->assertDatabaseCount('freelancer_keahlian', 0);
        $this->assertDatabaseCount('log_aktivitas', 0);
    }

    public function test_hal_skill_dan_cv_menampilkan_state_kosong(): void
    {
        [$freelancer] = $this->freelancer();
        $this->withoutVite();

        $this->actingAs($freelancer)
            ->get(route('freelancer-profile.keahlian-cv.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('freelancer/keahlian-cv/index')
                ->has('skillOptions', 0)
                ->has('selectedSkillIds', 0)
                ->where('cv', null)
            );
    }

    public function test_cv_pdf_dapat_diunggah_diganti_dan_dihapus_dengan_berkas_fisik(): void
    {
        Storage::fake('local');
        [$freelancer, $profile] = $this->freelancer();

        $this->actingAs($freelancer)
            ->post(route('freelancer-profile.keahlian-cv.cv.upload'), [
                'cv' => UploadedFile::fake()->create('resume-old.pdf', 100, 'application/pdf'),
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $profile->refresh();
        $pathLama = $profile->cv_path;
        $this->assertNotNull($pathLama);
        Storage::disk('local')->assertExists($pathLama);
        $this->assertSame('resume-old.pdf', $profile->cv_nama_asli);

        $this->actingAs($freelancer)
            ->post(route('freelancer-profile.keahlian-cv.cv.upload'), [
                'cv' => UploadedFile::fake()->create('resume-new.pdf', 120, 'application/pdf'),
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $profile->refresh();
        $pathBaru = $profile->cv_path;
        $this->assertNotSame($pathLama, $pathBaru);
        Storage::disk('local')->assertMissing($pathLama);
        Storage::disk('local')->assertExists($pathBaru);
        $this->assertSame('resume-new.pdf', $profile->cv_nama_asli);

        $this->actingAs($freelancer)
            ->delete(route('freelancer-profile.keahlian-cv.cv.destroy'))
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $profile->refresh();
        $this->assertNull($profile->cv_path);
        $this->assertNull($profile->cv_nama_asli);
        Storage::disk('local')->assertMissing($pathBaru);
        $this->assertDatabaseCount('log_aktivitas', 3);
    }

    public function test_nama_cv_disanitasi_saat_disimpan_ditampilkan_dan_diunduh(): void
    {
        Storage::fake('local');
        [$freelancer, $profile] = $this->freelancer();
        $temporaryFile = tempnam(sys_get_temp_dir(), 'cv-upload-');
        file_put_contents($temporaryFile, '%PDF-1.4 test');
        $originalName = '..\\..\\'.str_repeat('a', 260)."\r\n.pdf";
        $file = new UploadedFile($temporaryFile, $originalName, 'application/pdf', UPLOAD_ERR_OK, true);

        try {
            app(ProfilKeahlianCvService::class)->unggahCv($freelancer, $profile, $file);
        } finally {
            if (is_file($temporaryFile)) {
                unlink($temporaryFile);
            }
        }

        $profile->refresh();
        $safeName = $profile->cv_nama_asli;
        $this->assertSame(255, mb_strlen($safeName));
        $this->assertStringEndsWith('.pdf', $safeName);
        $this->assertStringNotContainsString('..', $safeName);
        $this->assertStringNotContainsString('\\', $safeName);
        $this->assertStringNotContainsString("\r", $safeName);
        $this->assertStringNotContainsString("\n", $safeName);

        $this->assertSame($safeName, app(ProfilKeahlianCvService::class)->dataHalaman($profile)['cv']['nama']);
        $response = $this->actingAs($freelancer)
            ->get(route('freelancer-profile.cv.download', $profile->id))
            ->assertOk();
        $contentDisposition = $response->headers->get('content-disposition');
        $this->assertStringNotContainsString("\r", $contentDisposition);
        $this->assertStringNotContainsString("\n", $contentDisposition);
        $this->assertStringContainsString('.pdf', $contentDisposition);
    }

    public function test_cv_tidak_dapat_dihapus_jika_belum_diunggah(): void
    {
        [$freelancer] = $this->freelancer();

        $this->actingAs($freelancer)
            ->delete(route('freelancer-profile.keahlian-cv.cv.destroy'))
            ->assertRedirect()
            ->assertSessionHasErrors('cv');

        $this->assertDatabaseCount('log_aktivitas', 0);
    }

    public function test_unduh_cv_menghasilkan_404_jika_path_atau_berkas_fisik_tidak_ada(): void
    {
        Storage::fake('local');
        [$freelancer, $profile] = $this->freelancer();
        $route = route('freelancer-profile.cv.download', $profile->id);

        $this->actingAs($freelancer)->get($route)->assertNotFound();

        $profile->forceFill([
            'cv_path' => "cv/{$freelancer->id}/missing.pdf",
            'cv_nama_asli' => 'missing.pdf',
        ])->save();

        $this->actingAs($freelancer)->get($route)->assertNotFound();
    }

    public static function perubahanCv(): array
    {
        return ['ganti' => [true], 'hapus' => [false]];
    }

    #[DataProvider('perubahanCv')]
    public function test_perubahan_cv_berhasil_meski_cleanup_file_lama_perlu_retry(bool $ganti): void
    {
        $disk = Storage::fake('local');
        [$freelancer, $profile] = $this->freelancer();
        $pathLama = "cv/{$freelancer->id}/lama.pdf";
        $disk->put($pathLama, 'CV QA');
        $profile->forceFill(['cv_path' => $pathLama, 'cv_nama_asli' => 'lama.pdf'])->save();
        $diskGagal = Mockery::mock($disk);
        $diskGagal->shouldReceive('delete')->once()->with($pathLama)->andReturnFalse();
        Storage::set('local', $diskGagal);
        $this->actingAs($freelancer);

        $response = $ganti
            ? $this->post(route('freelancer-profile.keahlian-cv.cv.upload'), [
                'cv' => UploadedFile::fake()->create('baru.pdf', 100, 'application/pdf'),
            ])
            : $this->delete(route('freelancer-profile.keahlian-cv.cv.destroy'));
        $response->assertRedirect()->assertSessionHasNoErrors()->assertSessionHas('success');

        $profile->refresh();
        if ($ganti) {
            $this->assertSame('baru.pdf', $profile->cv_nama_asli);
            $this->assertNotSame($pathLama, $profile->cv_path);
            $disk->assertExists($profile->cv_path);
        } else {
            $this->assertNull($profile->cv_path);
            $this->assertNull($profile->cv_nama_asli);
        }
        $disk->assertExists($pathLama);
        $this->assertDatabaseHas('private_file_deletions', ['file_path' => $pathLama, 'attempts' => 1]);

        Storage::set('local', $disk);
        $this->assertSame(1, app(PrivateFileCleanupService::class)->retryPending());
        $disk->assertMissing($pathLama);
        $this->assertDatabaseEmpty('private_file_deletions');
    }

    public function test_cv_upload_membersihkan_file_baru_jika_transaksi_audit_gagal(): void
    {
        Storage::fake('local');
        [$freelancer, $profile] = $this->freelancer();

        $this->mock(LogAktivitasService::class, function ($mock): void {
            $mock->shouldReceive('catat')
                ->once()
                ->andThrow(new RuntimeException('Audit tidak tersedia.'));
        });

        try {
            app(ProfilKeahlianCvService::class)->unggahCv(
                $freelancer,
                $profile,
                UploadedFile::fake()->create('resume.pdf', 100, 'application/pdf')
            );
            $this->fail('Expected the audit transaction to fail.');
        } catch (RuntimeException $exception) {
            $this->assertSame('Audit tidak tersedia.', $exception->getMessage());
        }

        $profile->refresh();
        $this->assertNull($profile->cv_path);
        $this->assertDatabaseCount('private_file_deletions', 0);
        $this->assertSame([], Storage::disk('local')->allFiles("cv/{$freelancer->id}"));
    }

    public function test_cv_menerima_pdf_sampai_lima_mb_dan_menolak_berkas_lain_atau_terlalu_besar(): void
    {
        Storage::fake('local');
        [$freelancer, $profile] = $this->freelancer();

        foreach ([
            UploadedFile::fake()->create('resume.txt', 50, 'text/plain'),
            UploadedFile::fake()->create('resume-large.pdf', 5121, 'application/pdf'),
        ] as $file) {
            $this->actingAs($freelancer)
                ->post(route('freelancer-profile.keahlian-cv.cv.upload'), ['cv' => $file])
                ->assertSessionHasErrors('cv');
        }

        $this->actingAs($freelancer)
            ->post(route('freelancer-profile.keahlian-cv.cv.upload'), [
                'cv' => UploadedFile::fake()->create('resume.pdf', 5120, 'application/pdf'),
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $profile->refresh();
        $this->assertNotNull($profile->cv_path);
        Storage::disk('local')->assertExists($profile->cv_path);
    }

    public function test_cv_hanya_dapat_diunduh_pemilik_admin_atau_klien_pemilik_lowongan_yang_menerima_lamaran(): void
    {
        Storage::fake('local');
        [$freelancer, $profile] = $this->freelancer();
        $path = UploadedFile::fake()->create('resume.pdf', 100, 'application/pdf')->store("cv/{$freelancer->id}", 'local');
        $profile->setAttribute('cv_path', $path);
        $profile->setAttribute('cv_nama_asli', 'resume.pdf');
        $profile->save();

        $response = $this->actingAs($freelancer)
            ->get(route('freelancer-profile.cv.download', $profile->id))
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf')
            ->assertHeader('content-disposition');

        $this->assertTrue($response->headers->hasCacheControlDirective('private'));
        $this->assertTrue($response->headers->hasCacheControlDirective('no-store'));
        $response->assertHeader('X-Content-Type-Options', 'nosniff');

        $unauthorizedClient = User::factory()->create(['role' => Role::KLIEN]);
        $unauthorizedClient->klienProfile()->create([
            'nama_organisasi' => 'Klien tanpa lamaran',
            'jenis' => 'UMKM',
            'alamat' => 'Alamat uji',
        ]);

        $this->actingAs($unauthorizedClient)
            ->get(route('freelancer-profile.cv.download', $profile->id))
            ->assertForbidden();

        $otherFreelancer = User::factory()->create(['role' => Role::FREELANCER]);
        $otherFreelancer->freelancerProfile()->create();

        $this->actingAs($otherFreelancer)
            ->get(route('freelancer-profile.cv.download', $profile->id))
            ->assertForbidden();

        $admin = User::factory()->create(['role' => Role::ADMIN]);
        $this->actingAs($admin)
            ->get(route('freelancer-profile.cv.download', $profile->id))
            ->assertOk();

        $client = User::factory()->create(['role' => Role::KLIEN]);
        $clientProfile = $client->klienProfile()->create([
            'nama_organisasi' => 'Klien dengan lamaran',
            'jenis' => 'UMKM',
            'alamat' => 'Alamat uji',
        ]);
        $kategori = KategoriKeahlian::query()->create(['nama' => 'Teknologi']);
        $lowonganId = DB::table('lowongan')->insertGetId([
            'klien_profile_id' => $clientProfile->id,
            'kategori_id' => $kategori->id,
            'mode' => 'Karier',
            'judul' => 'Backend Developer',
            'deskripsi' => 'Posisi pengembangan backend.',
            'anggaran_min' => '1000000.00',
            'anggaran_maks' => '2000000.00',
            'tenggat' => now()->addMonth()->toDateString(),
            'status' => 'aktif',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        DB::table('lamaran')->insert([
            'lowongan_id' => $lowonganId,
            'freelancer_profile_id' => $profile->id,
            'proposal' => 'Saya tertarik dengan posisi ini.',
            'penawaran_harga' => '1500000.00',
            'estimasi_hari' => 14,
            'status' => 'Dikirim',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        foreach (['Rejected', 'Ditarik', 'Ditutup'] as $inactiveStatus) {
            DB::table('lamaran')->where('lowongan_id', $lowonganId)->update(['status' => $inactiveStatus]);
            $this->actingAs($client)
                ->get(route('freelancer-profile.cv.download', $profile->id))
                ->assertForbidden();
        }

        foreach (['Dikirim', 'Under Review', 'Accepted'] as $activeStatus) {
            DB::table('lamaran')->where('lowongan_id', $lowonganId)->update(['status' => $activeStatus]);
            $this->actingAs($client)
                ->get(route('freelancer-profile.cv.download', $profile->id))
                ->assertOk();
        }

        Storage::disk('local')->assertExists($path);
        $audit = LogAktivitas::query()->where('aksi', 'UNDUH_CV_FREELANCER')->latest('id')->firstOrFail();
        $this->assertSame(['cv_path' => $path], $audit->data_baru);
        $this->assertArrayNotHasKey('isi_berkas', $audit->data_baru);
    }

    public function test_tamu_ditolak_dan_salah_satu_lamaran_aktif_mengizinkan_klien_mengunduh_cv(): void
    {
        Storage::fake('local');
        [$freelancer, $profile] = $this->freelancer();
        $path = "cv/{$freelancer->id}/resume.pdf";
        Storage::disk('local')->put($path, '%PDF-1.4 test');
        $profile->forceFill(['cv_path' => $path, 'cv_nama_asli' => 'resume.pdf'])->save();
        $downloadUrl = route('freelancer-profile.cv.download', $profile->id);

        $this->get($downloadUrl)->assertRedirect(route('login'));

        $client = User::factory()->create(['role' => Role::KLIEN]);
        $clientProfile = $client->klienProfile()->create([
            'nama_organisasi' => 'Klien multi lamaran',
            'jenis' => 'UMKM',
            'alamat' => 'Alamat uji',
        ]);
        $category = KategoriKeahlian::query()->create(['nama' => 'Teknologi']);

        foreach (['Rejected', 'Under Review'] as $status) {
            $jobId = DB::table('lowongan')->insertGetId([
                'klien_profile_id' => $clientProfile->id,
                'kategori_id' => $category->id,
                'mode' => 'Karier',
                'judul' => "Posisi {$status}",
                'deskripsi' => 'Posisi untuk uji akses CV.',
                'anggaran_min' => '1000000.00',
                'anggaran_maks' => '2000000.00',
                'tenggat' => now()->addMonth()->toDateString(),
                'status' => 'aktif',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            DB::table('lamaran')->insert([
                'lowongan_id' => $jobId,
                'freelancer_profile_id' => $profile->id,
                'proposal' => "Lamaran {$status}.",
                'penawaran_harga' => '1500000.00',
                'estimasi_hari' => 14,
                'status' => $status,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $this->actingAs($client)
            ->get($downloadUrl)
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');
    }
}
