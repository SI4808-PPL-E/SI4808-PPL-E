<?php

declare(strict_types=1);

namespace Tests\Feature;

use Database\Seeders\PbiM302LowonganDummySeeder;
use Database\Seeders\PbiM501Seeder;
use Database\Seeders\PbiM603TagihanEscrowSeeder;
use Illuminate\Support\Facades\DB;
use LogicException;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class DemoSeederEnvironmentTest extends TestCase
{
    public static function demoSeeders(): array
    {
        return [
            'lowongan di produksi' => [PbiM302LowonganDummySeeder::class, 'production'],
            'workspace di produksi' => [PbiM501Seeder::class, 'production'],
            'escrow di produksi' => [PbiM603TagihanEscrowSeeder::class, 'production'],
            'workspace di staging' => [PbiM501Seeder::class, 'staging'],
        ];
    }

    #[DataProvider('demoSeeders')]
    public function test_fixture_ditolak_sebelum_koneksi_database(string $seeder, string $environment): void
    {
        $this->app->instance('env', $environment);
        DB::shouldReceive('connection')->never();

        $this->expectException(LogicException::class);
        $this->expectExceptionMessage('Seeder demo hanya boleh berjalan di lingkungan local atau testing.');

        $this->app->call([$this->app->make($seeder), 'run']);
    }
}
