<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Revisi PBI-M6-05 (KE-28), review PM Galih 15 Desember 2026 — biaya layanan Klien atas
 * bagian pekerjaan yang sudah selesai tetap ditahan platform.
 *
 * - Kolom bagi_biaya_klien: biaya Klien yang ditahan pada keputusan Bagi Dana.
 * - Laporan Bagi Dana lama (dibuat dengan kebijakan sebelumnya, tanpa biaya Klien ditahan)
 *   diisi 0.00 sesuai yang benar-benar terjadi (keputusan pengguna).
 * - PostgreSQL: CHECK laporan_kendala_bagi_dana_check ikut mensyaratkan kolom ini.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('laporan_kendala', function (Blueprint $table) {
            $table->decimal('bagi_biaya_klien', 15, 2)->nullable();
        });

        DB::table('laporan_kendala')
            ->where('keputusan', 'Bagi Dana')
            ->update(['bagi_biaya_klien' => '0.00']);

        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE laporan_kendala DROP CONSTRAINT laporan_kendala_bagi_dana_check');
            DB::statement("ALTER TABLE laporan_kendala ADD CONSTRAINT laporan_kendala_bagi_dana_check CHECK (COALESCE(keputusan = 'Bagi Dana', false) = (bagi_porsi_freelancer IS NOT NULL AND bagi_biaya_freelancer IS NOT NULL AND bagi_biaya_klien IS NOT NULL AND bagi_porsi_klien IS NOT NULL AND bagi_milestone IS NOT NULL) AND (bagi_porsi_freelancer IS NULL OR (bagi_porsi_freelancer > 0 AND bagi_biaya_freelancer >= 0 AND bagi_biaya_klien >= 0 AND bagi_porsi_klien > 0)))");
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE laporan_kendala DROP CONSTRAINT laporan_kendala_bagi_dana_check');
            DB::statement("ALTER TABLE laporan_kendala ADD CONSTRAINT laporan_kendala_bagi_dana_check CHECK (COALESCE(keputusan = 'Bagi Dana', false) = (bagi_porsi_freelancer IS NOT NULL AND bagi_biaya_freelancer IS NOT NULL AND bagi_porsi_klien IS NOT NULL AND bagi_milestone IS NOT NULL) AND (bagi_porsi_freelancer IS NULL OR (bagi_porsi_freelancer > 0 AND bagi_biaya_freelancer >= 0 AND bagi_porsi_klien > 0)))");
        }

        Schema::table('laporan_kendala', function (Blueprint $table) {
            $table->dropColumn('bagi_biaya_klien');
        });
    }
};
