<?php

declare(strict_types=1);

namespace Tests\Feature\Modul6;

use Illuminate\Support\Facades\DB;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Tests\PostgresConcurrencyTarget;
use Tests\TestCase;

class PostgresConcurrencyTargetTest extends TestCase
{
    public function test_accepts_matching_resolved_local_target_without_connecting(): void
    {
        config(['database.connections.target_probe' => [
            'driver' => 'pgsql',
            'host' => '127.0.0.1',
            'port' => 5432,
            'database' => 'jobmate_probe_uji',
            'search_path' => 'public',
        ]]);

        $target = DB::connection('target_probe');

        $this->assertSame(['127.0.0.1', '5432', 'jobmate_probe_uji'], PostgresConcurrencyTarget::verify($target, 'jobmate_probe_uji'));
        $this->assertInstanceOf(\Closure::class, $target->getRawPdo());
    }

    #[DataProvider('invalidTargets')]
    public function test_rejects_unsafe_resolved_target_without_connecting(string $url, string $expected): void
    {
        config(['database.connections.target_probe' => [
            'driver' => 'pgsql',
            'host' => '127.0.0.1',
            'database' => 'jobmate_probe_uji',
            'search_path' => 'public',
            'url' => $url,
        ]]);

        $target = DB::connection('target_probe');
        $this->assertInstanceOf(\Closure::class, $target->getRawPdo());
        $this->expectException(RuntimeException::class);

        PostgresConcurrencyTarget::verify($target, $expected);
    }

    public static function invalidTargets(): array
    {
        return [
            'URL overrides raw database' => ['pgsql://127.0.0.1/other', 'jobmate_probe_uji'],
            'different database with test suffix' => ['pgsql://127.0.0.1/other_uji', 'jobmate_probe_uji'],
            'remote host' => ['pgsql://db.example.test/jobmate_probe_uji', 'jobmate_probe_uji'],
            'missing explicit opt-in target' => ['pgsql://127.0.0.1/jobmate_probe_uji', ''],
        ];
    }
}
