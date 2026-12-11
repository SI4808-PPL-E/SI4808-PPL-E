<?php

declare(strict_types=1);

namespace Tests\Feature\Auth;

use App\Models\User;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Enums\StatusAkun;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_screen_can_be_rendered(): void
    {
        $response = $this->get('/register');

        $response->assertStatus(200);
    }

    public function test_new_freelancer_can_register_and_profile_is_created(): void
    {
        $response = $this->post('/register', [
            'name' => 'Budi Freelancer',
            'email' => 'budi@example.com',
            'role' => 'Freelancer',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $this->assertGuest();
        $response->assertRedirect(route('login'));
        $response->assertSessionHas(
            'status',
            'Registrasi berhasil. Silakan login menggunakan akun Anda.'
        );

        $user = User::where('email', 'budi@example.com')->first();
        $this->assertNotNull($user);
        $this->assertSame(Role::FREELANCER, $user->role);
        $this->assertSame(StatusAkun::AKTIF, $user->status);

        $this->assertNotNull($user->freelancerProfile);
        $this->assertSame('Belum Terverifikasi', $user->freelancerProfile->status_verifikasi);
        $this->assertSame(0, $user->freelancerProfile->total_bulan_pengalaman);
    }

    public function test_new_klien_can_register_with_organization_name(): void
    {
        $response = $this->post('/register', [
            'name' => 'Siti Klien',
            'email' => 'siti@example.com',
            'role' => 'Klien',
            'nama_organisasi' => 'PT Solusi Bangsa',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $this->assertGuest();
        $response->assertRedirect(route('login'));

        $user = User::where('email', 'siti@example.com')->first();
        $this->assertNotNull($user);
        $this->assertSame(Role::KLIEN, $user->role);
        $this->assertNotNull($user->klienProfile);
        $this->assertSame('PT Solusi Bangsa', $user->klienProfile->nama_organisasi);
    }

    public function test_klien_registration_fails_without_organization_name(): void
    {
        $response = $this->post('/register', [
            'name' => 'Siti Klien',
            'email' => 'siti_error@example.com',
            'role' => 'Klien',
            'nama_organisasi' => '',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertSessionHasErrors(['nama_organisasi']);
        $this->assertDatabaseMissing('users', ['email' => 'siti_error@example.com']);
    }

    public function test_registration_fails_with_duplicate_email(): void
    {
        User::factory()->create([
            'email' => 'existing@example.com',
        ]);

        $response = $this->post('/register', [
            'name' => 'Duplikat User',
            'email' => 'existing@example.com',
            'role' => 'Freelancer',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertSessionHasErrors(['email']);
    }

    public function test_registration_fails_with_invalid_role(): void
    {
        $response = $this->post('/register', [
            'name' => 'Hacker Admin',
            'email' => 'hacker@example.com',
            'role' => 'Admin',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertSessionHasErrors(['role']);
    }

    public function test_registration_fails_with_unconfirmed_password(): void
    {
        $response = $this->post('/register', [
            'name' => 'Test Mismatch',
            'email' => 'mismatch@example.com',
            'role' => 'Freelancer',
            'password' => 'password123',
            'password_confirmation' => 'beda12345',
        ]);

        $response->assertSessionHasErrors(['password']);
    }

    public function test_freelancer_registration_initializes_zero_balance_dompet_when_table_exists(): void
    {
        $createdTempTable = false;

        if (! Schema::hasTable('dompet')) {
            Schema::create('dompet', function (Blueprint $table): void {
                $table->id();
                $table->foreignId('freelancer_profile_id')->unique()->constrained('freelancer_profiles')->cascadeOnDelete();
                $table->decimal('saldo', 15, 2)->default(0);
                $table->timestamps();
            });
            $createdTempTable = true;
        }

        try {
            $response = $this->post('/register', [
                'name' => 'Freelancer Dompet',
                'email' => 'dompet-uji@example.com',
                'role' => 'Freelancer',
                'password' => 'password123',
                'password_confirmation' => 'password123',
            ]);

            $response->assertRedirect(route('login'));

            $user = User::where('email', 'dompet-uji@example.com')->firstOrFail();

            $this->assertDatabaseHas('dompet', [
                'freelancer_profile_id' => $user->freelancerProfile->id,
                'saldo' => 0,
            ]);
        } finally {
            if ($createdTempTable) {
                Schema::dropIfExists('dompet');
            }
        }
    }
}
