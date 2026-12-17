<?php

declare(strict_types=1);

namespace Tests;

use Illuminate\Database\Connection;
use RuntimeException;

final class PostgresConcurrencyTarget
{
    /** @return array{string, string, string} */
    public static function verify(Connection $connection, string $expected): array
    {
        $host = $connection->getConfig('host');
        if (
            $connection->getDriverName() !== 'pgsql'
            || ! in_array($host, ['127.0.0.1', 'localhost'], true)
            || $connection->getConfig('search_path') !== 'public'
            || ! preg_match('/\A[a-z][a-z0-9_]*_(uji|test)\z/', $expected)
            || $connection->getDatabaseName() !== $expected
        ) {
            throw new RuntimeException('Uji konkurensi memerlukan koneksi PostgreSQL lokal ke database sekali pakai yang ditetapkan secara eksplisit.');
        }

        return [$host, (string) $connection->getConfig('port'), $expected];
    }
}
