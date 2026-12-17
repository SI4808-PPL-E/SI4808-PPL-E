<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\PbiM501Seeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Tests\TestCase;

class DemoSeederPasswordTest extends TestCase
{
    use RefreshDatabase;

    public function test_password_lokal_berlaku_untuk_akun_baru_tanpa_merotasi_akun_lama(): void
    {
        $password = Str::random(32);
        config(['demo.password' => $password]);
        $this->seed(PbiM501Seeder::class);

        $users = User::query()->pluck('password', 'id');
        $this->assertCount(2, $users);
        foreach ($users as $hash) {
            $this->assertTrue(Hash::check($password, $hash));
        }

        config(['demo.password' => Str::random(32)]);
        $this->seed(PbiM501Seeder::class);

        $this->assertSame($users->all(), User::query()->pluck('password', 'id')->all());
    }

    public function test_tanpa_konfigurasi_setiap_akun_demo_mendapat_password_acak_sendiri(): void
    {
        config(['demo.password' => null]);
        $generated = [Str::random(48), Str::random(48)];
        Str::createRandomStringsUsingSequence($generated);

        try {
            $this->seed(PbiM501Seeder::class);
        } finally {
            Str::createRandomStringsNormally();
        }

        $hashes = User::query()->orderBy('id')->pluck('password');
        $this->assertCount(2, $hashes);
        foreach ($generated as $index => $password) {
            $this->assertTrue(Hash::check($password, $hashes[$index]));
            $this->assertFalse(Hash::check($password, $hashes[1 - $index]));
        }
    }
}
