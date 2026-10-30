<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Enums\StatusAkun;
use App\Modules\Shared\Models\LogAktivitas;
use App\Modules\Shared\Services\AuditLogService;
use App\Modules\Shared\Services\LogAktivitasService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class Sprint0FondasiTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_has_role_and_status_enums_and_helpers(): void
    {
        $admin = User::factory()->create([
            'role' => Role::ADMIN,
            'status' => StatusAkun::AKTIF,
        ]);

        $this->assertSame(Role::ADMIN, $admin->role);
        $this->assertSame(StatusAkun::AKTIF, $admin->status);
        $this->assertTrue($admin->isAdmin());
        $this->assertFalse($admin->isKlien());
        $this->assertFalse($admin->isFreelancer());

        $klien = User::factory()->create([
            'role' => Role::KLIEN,
        ]);
        $this->assertTrue($klien->isKlien());

        $freelancer = User::factory()->create([
            'role' => Role::FREELANCER,
        ]);
        $this->assertTrue($freelancer->isFreelancer());
    }

    public function test_inactive_user_cannot_login_and_gets_validation_message(): void
    {
        $inactiveUser = User::factory()->create([
            'email' => 'inactive@example.com',
            'password' => bcrypt('password'),
            'status' => StatusAkun::NONAKTIF,
        ]);

        $response = $this->post('/login', [
            'email' => 'inactive@example.com',
            'password' => 'password',
        ]);

        $response->assertSessionHasErrors([
            'email' => 'Akun Anda dinonaktifkan.',
        ]);

        $this->assertGuest();
    }

    public function test_freelancer_and_klien_profile_models_and_relationships(): void
    {
        $userFreelancer = User::factory()->create(['role' => Role::FREELANCER]);
        $profileFreelancer = FreelancerProfile::create([
            'user_id' => $userFreelancer->id,
            'bio' => 'Junior Web Developer',
            'total_bulan_pengalaman' => 12,
        ]);

        $this->assertDatabaseHas('freelancer_profiles', [
            'user_id' => $userFreelancer->id,
            'bio' => 'Junior Web Developer',
            'status_verifikasi' => 'Belum Terverifikasi',
        ]);

        $this->assertSame($userFreelancer->id, $profileFreelancer->user->id);
        $this->assertSame($profileFreelancer->id, $userFreelancer->freelancerProfile->id);

        $userKlien = User::factory()->create(['role' => Role::KLIEN]);
        $profileKlien = KlienProfile::create([
            'user_id' => $userKlien->id,
            'nama_organisasi' => 'PT Maju Bersama',
            'jenis' => 'Perusahaan',
            'alamat' => 'Jl. Jenderal Sudirman No. 12',
        ]);

        $this->assertDatabaseHas('klien_profiles', [
            'user_id' => $userKlien->id,
            'nama_organisasi' => 'PT Maju Bersama',
        ]);

        $this->assertSame($userKlien->id, $profileKlien->user->id);
        $this->assertSame($profileKlien->id, $userKlien->klienProfile->id);
    }

    public function test_audit_log_service_records_activity(): void
    {
        $user = User::factory()->create();
        $auditService = new AuditLogService;

        $dataLama = ['status' => 'Belum Terverifikasi'];
        $dataBaru = ['status' => 'Approved'];

        $auditService->catat(
            userId: $user->id,
            aksi: 'VERIFIKASI_FREELANCER',
            entitas: $user,
            dataLama: $dataLama,
            dataBaru: $dataBaru
        );

        $this->assertDatabaseHas('log_aktivitas', [
            'user_id' => $user->id,
            'aksi' => 'VERIFIKASI_FREELANCER',
            'entitas_tipe' => User::class,
            'entitas_id' => $user->id,
        ]);

        $log = LogAktivitas::where('aksi', 'VERIFIKASI_FREELANCER')->first();
        $this->assertNotNull($log);
        $this->assertSame($dataLama, $log->data_lama);
        $this->assertSame($dataBaru, $log->data_baru);
        $this->assertNull($log->updated_at);
        $this->assertNotNull($log->created_at);
    }

    public function test_log_aktivitas_service_alias_and_role_middleware(): void
    {
        $logService = new LogAktivitasService;
        $this->assertInstanceOf(AuditLogService::class, $logService);

        Route::get('/test-admin-only', function () {
            return 'OK Admin';
        })->middleware(['web', 'role:Admin']);

        $freelancer = User::factory()->create(['role' => Role::FREELANCER]);
        $admin = User::factory()->create(['role' => Role::ADMIN]);

        $this->actingAs($freelancer)->get('/test-admin-only')->assertForbidden();
        $this->actingAs($admin)->get('/test-admin-only')->assertOk();
    }
}
