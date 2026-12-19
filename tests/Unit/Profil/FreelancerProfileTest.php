<?php

declare(strict_types=1);

namespace Tests\Unit\Profil;

use App\Modules\Profil\Models\FreelancerProfile;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class FreelancerProfileTest extends TestCase
{
    /**
     * @return array<string, array{status: ?string, expected: bool}>
     */
    public static function statusVerifikasiProvider(): array
    {
        return [
            'approved' => ['status' => 'Approved', 'expected' => true],
            'verified' => ['status' => 'Verified', 'expected' => true],
            'terverifikasi' => ['status' => 'Terverifikasi', 'expected' => true],
            'belum terverifikasi' => ['status' => 'Belum Terverifikasi', 'expected' => false],
            'menunggu' => ['status' => 'Menunggu', 'expected' => false],
            'menunggu verifikasi' => ['status' => 'Menunggu Verifikasi', 'expected' => false],
            'pending' => ['status' => 'Pending', 'expected' => false],
            'rejected' => ['status' => 'Rejected', 'expected' => false],
            'ditolak' => ['status' => 'Ditolak', 'expected' => false],
            'dibatalkan' => ['status' => 'Dibatalkan', 'expected' => false],
            'empty string' => ['status' => '', 'expected' => false],
            'null value' => ['status' => null, 'expected' => false],
            'lowercase approved' => ['status' => 'approved', 'expected' => false],
            'lowercase verified' => ['status' => 'verified', 'expected' => false],
            'lowercase terverifikasi' => ['status' => 'terverifikasi', 'expected' => false],
            'whitespace padded' => ['status' => ' Approved ', 'expected' => false],
        ];
    }

    #[DataProvider('statusVerifikasiProvider')]
    public function test_is_terverifikasi_resolves_canonical_verification_statuses(?string $status, bool $expected): void
    {
        $profile = new FreelancerProfile([
            'status_verifikasi' => $status,
        ]);

        $this->assertSame($expected, $profile->isTerverifikasi());
    }

    public function test_status_verifikasi_diterima_constant_matches_supported_canonical_values(): void
    {
        $this->assertSame(
            ['Approved', 'Verified', 'Terverifikasi'],
            FreelancerProfile::STATUS_VERIFIKASI_DITERIMA
        );
    }
}
