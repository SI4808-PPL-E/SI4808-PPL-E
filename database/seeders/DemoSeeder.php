<?php

declare(strict_types=1);

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use LogicException;

abstract class DemoSeeder extends Seeder
{
    final protected function pastikanLingkunganDemo(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            throw new LogicException('Seeder demo hanya boleh berjalan di lingkungan local atau testing.');
        }
    }

    final protected function hashPasswordDemo(): string
    {
        $password = config('demo.password');

        if ($password === null || $password === '') {
            return Hash::make(Str::random(48));
        }

        if (! is_string($password) || strlen($password) < 16 || strlen($password) > 72) {
            throw new LogicException('JOBMATE_DEMO_PASSWORD harus berupa teks dengan panjang 16 sampai 72 byte.');
        }

        return Hash::make($password);
    }
}
