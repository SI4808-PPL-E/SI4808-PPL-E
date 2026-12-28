<?php

declare(strict_types=1);

namespace Tests\Feature\Modul2;

use App\Models\User;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Enums\StatusAkun;
use App\Modules\Shared\Models\LogAktivitas;
use App\Modules\Verifikasi\Services\KelolaAkunService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class KelolaAkunTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->admin()->create();
    }

    public function test_tamu_diarahkan_ke_login(): void
    {
        $this->get(route('admin.pengguna.index'))->assertRedirect(route('login'));
    }

    public function test_freelancer_dan_klien_tidak_dapat_mengelola_akun(): void
    {
        $target = User::factory()->create(['role' => Role::FREELANCER]);

        foreach ([Role::FREELANCER, Role::KLIEN] as $role) {
            $user = User::factory()->create(['role' => $role]);

            $this->actingAs($user)->get(route('admin.pengguna.index'))->assertForbidden();

            $this->actingAs($user)
                ->put(route('admin.pengguna.status', $target->id), [
                    'status' => StatusAkun::NONAKTIF->value,
                    'alasan' => 'Percobaan tanpa wewenang.',
                ])
                ->assertForbidden();
        }

        $this->assertSame(StatusAkun::AKTIF, $target->refresh()->status);
    }

    public function test_admin_melihat_daftar_akun_dan_filter_peran(): void
    {
        $admin = $this->admin();
        $klien = User::factory()->klien()->create(['name' => 'Klien Uji']);
        User::factory()->create(['name' => 'Freelancer Uji']);

        $this->actingAs($admin)
            ->get(route('admin.pengguna.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/pengguna/index')
                ->has('pengguna.data', 3)
                ->has('daftarPeran', 3)
                ->has('daftarStatus', 2)
            );

        $this->actingAs($admin)
            ->get(route('admin.pengguna.index', ['peran' => Role::KLIEN->value]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('pengguna.data', 1)
                ->where('pengguna.data.0.id', $klien->id)
                ->where('pengguna.data.0.peran', Role::KLIEN->value)
                ->where('filter.peran', Role::KLIEN->value)
            );

        $this->actingAs($admin)
            ->get(route('admin.pengguna.index', ['cari' => 'Klien Uji']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('pengguna.data', 1)
                ->where('pengguna.data.0.id', $klien->id)
            );
    }

    public function test_nonaktifkan_akun_menghapus_sesi_dan_mencatat_alasan(): void
    {
        $admin = $this->admin();
        $target = User::factory()->create(['role' => Role::FREELANCER]);

        DB::table('sessions')->insert([
            'id' => 'sesi-uji-target',
            'user_id' => $target->id,
            'ip_address' => '127.0.0.1',
            'user_agent' => 'PHPUnit',
            'payload' => 'payload-uji',
            'last_activity' => now()->timestamp,
        ]);

        $alasan = 'Indikasi penyalahgunaan akun pada pengajuan.';

        $this->actingAs($admin)
            ->put(route('admin.pengguna.status', $target->id), [
                'status' => StatusAkun::NONAKTIF->value,
                'alasan' => $alasan,
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $this->assertSame(StatusAkun::NONAKTIF, $target->refresh()->status);
        $this->assertDatabaseMissing('sessions', ['id' => 'sesi-uji-target']);

        $log = LogAktivitas::query()->where('aksi', 'NONAKTIFKAN_AKUN')->sole();
        $this->assertSame(StatusAkun::AKTIF->value, $log->data_lama['status']);
        $this->assertSame(StatusAkun::NONAKTIF->value, $log->data_baru['status']);
        $this->assertSame($alasan, $log->data_baru['alasan']);
        $this->assertSame($admin->id, $log->user_id);
    }

    public function test_cookie_ingat_saya_tidak_berlaku_setelah_akun_dinonaktifkan(): void
    {
        $target = User::factory()->create(['role' => Role::FREELANCER]);
        $namaCookie = Auth::guard('web')->getRecallerName();

        $cookie = $this->post(route('login'), [
            'email' => $target->email,
            'password' => 'password',
            'remember' => true,
        ])->assertRedirect()->getCookie($namaCookie)->getValue();

        // Sesi lama hilang, sehingga hanya cookie "Ingat saya" yang tersisa.
        $bukaDenganCookie = function () use ($namaCookie, $cookie) {
            $this->flushSession();
            Auth::forgetGuards();

            return $this->withCookie($namaCookie, $cookie)->get(route('dashboard'));
        };

        $bukaDenganCookie()->assertOk();

        app(KelolaAkunService::class)->ubahStatus($this->admin(), $target, StatusAkun::NONAKTIF, 'Pelanggaran syarat penggunaan.');

        $bukaDenganCookie()->assertRedirect(route('login'));
        $this->assertGuest();
    }

    public function test_alasan_penonaktifan_wajib_diisi(): void
    {
        $target = User::factory()->create(['role' => Role::FREELANCER]);

        $this->actingAs($this->admin())
            ->put(route('admin.pengguna.status', $target->id), [
                'status' => StatusAkun::NONAKTIF->value,
            ])
            ->assertSessionHasErrors('alasan');

        $this->actingAs($this->admin())
            ->put(route('admin.pengguna.status', $target->id), [
                'status' => StatusAkun::NONAKTIF->value,
                'alasan' => 'no',
            ])
            ->assertSessionHasErrors('alasan');

        $this->assertSame(StatusAkun::AKTIF, $target->refresh()->status);
    }

    public function test_admin_tidak_dapat_menonaktifkan_akun_sendiri(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)
            ->put(route('admin.pengguna.status', $admin->id), [
                'status' => StatusAkun::NONAKTIF->value,
                'alasan' => 'Mencoba menonaktifkan diri sendiri.',
            ])
            ->assertSessionHasErrors('status');

        $this->assertSame(StatusAkun::AKTIF, $admin->refresh()->status);
    }

    public function test_admin_terakhir_tidak_dapat_dinonaktifkan(): void
    {
        $adminA = $this->admin();
        $adminB = $this->admin();

        $this->actingAs($adminA)
            ->put(route('admin.pengguna.status', $adminB->id), [
                'status' => StatusAkun::NONAKTIF->value,
                'alasan' => 'Rotasi admin sementara.',
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $this->assertSame(StatusAkun::NONAKTIF, $adminB->refresh()->status);

        // Hanya adminA yang masih aktif; adminB tidak boleh menonaktifkannya.
        $this->actingAs($adminB)
            ->put(route('admin.pengguna.status', $adminA->id), [
                'status' => StatusAkun::NONAKTIF->value,
                'alasan' => 'Percobaan menonaktifkan admin terakhir.',
            ])
            ->assertSessionHasErrors('status');

        $this->assertSame(StatusAkun::AKTIF, $adminA->refresh()->status);
    }

    public function test_akun_nonaktif_dapat_diaktifkan_kembali_dan_diaudit(): void
    {
        $target = User::factory()->nonaktif()->create(['role' => Role::KLIEN]);

        $this->actingAs($this->admin())
            ->put(route('admin.pengguna.status', $target->id), [
                'status' => StatusAkun::AKTIF->value,
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $this->assertSame(StatusAkun::AKTIF, $target->refresh()->status);
        $this->assertDatabaseHas('log_aktivitas', [
            'aksi' => 'AKTIFKAN_AKUN',
            'entitas_id' => $target->id,
        ]);
    }

    public function test_service_menolak_nonaktifkan_akun_sendiri_atau_admin_terakhir_dan_menghentikan_semua_sesi_target(): void
    {
        $service = app(KelolaAkunService::class);
        $adminAktif = $this->admin();
        $adminNonaktif = User::factory()->nonaktif()->admin()->create();
        $target = User::factory()->create(['role' => Role::FREELANCER]);
        $penggunaLain = User::factory()->create(['role' => Role::KLIEN]);

        try {
            $service->ubahStatus($adminAktif, $adminAktif, StatusAkun::NONAKTIF, 'Uji diri sendiri.');
            $this->fail('Service seharusnya menolak penonaktifan akun sendiri.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('status', $exception->errors());
        }

        try {
            $service->ubahStatus($adminNonaktif, $adminAktif, StatusAkun::NONAKTIF, 'Uji admin terakhir.');
            $this->fail('Service seharusnya menolak penonaktifan admin terakhir.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('status', $exception->errors());
        }

        $this->assertSame(StatusAkun::AKTIF, $adminAktif->refresh()->status);
        $this->assertDatabaseCount('log_aktivitas', 0);

        DB::table('sessions')->insert([
            [
                'id' => 'sesi-target-1',
                'user_id' => $target->id,
                'ip_address' => '127.0.0.1',
                'user_agent' => 'Browser A',
                'payload' => 'payload-1',
                'last_activity' => now()->timestamp,
            ],
            [
                'id' => 'sesi-target-2',
                'user_id' => $target->id,
                'ip_address' => '127.0.0.2',
                'user_agent' => 'Browser B',
                'payload' => 'payload-2',
                'last_activity' => now()->timestamp,
            ],
            [
                'id' => 'sesi-pengguna-lain',
                'user_id' => $penggunaLain->id,
                'ip_address' => '127.0.0.3',
                'user_agent' => 'Browser C',
                'payload' => 'payload-3',
                'last_activity' => now()->timestamp,
            ],
        ]);

        $service->ubahStatus($adminAktif, $target, StatusAkun::NONAKTIF, 'Pelanggaran syarat penggunaan.');
        $service->ubahStatus($adminAktif, $target->fresh(), StatusAkun::NONAKTIF, 'Panggilan ulang idempoten.');

        $this->assertSame(StatusAkun::NONAKTIF, $target->refresh()->status);
        $this->assertDatabaseMissing('sessions', ['id' => 'sesi-target-1']);
        $this->assertDatabaseMissing('sessions', ['id' => 'sesi-target-2']);
        $this->assertDatabaseHas('sessions', ['id' => 'sesi-pengguna-lain']);
        $this->assertSame(1, LogAktivitas::query()->where('aksi', 'NONAKTIFKAN_AKUN')->count());
    }
}
