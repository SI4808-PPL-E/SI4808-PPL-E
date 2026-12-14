<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Revisi PBI-M6-05 (KE-28) — Keputusan kendala "Bagi Dana".
 *
 * - Rincian pembagian disimpan di laporan_kendala (snapshot saat keputusan):
 *   porsi Freelancer (jumlah bobot milestone Done), biaya Freelancer, porsi Klien,
 *   dan daftar milestone Done. Diterima Freelancer = porsi - biaya.
 * - PostgreSQL: status invoice "Dibagi", keputusan "Bagi Dana", dan konsistensi
 *   keputusan Bagi Dana <=> rincian terisi.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('laporan_kendala', function (Blueprint $table) {
            $table->decimal('bagi_porsi_freelancer', 15, 2)->nullable();
            $table->decimal('bagi_biaya_freelancer', 15, 2)->nullable();
            $table->decimal('bagi_porsi_klien', 15, 2)->nullable();
            $table->json('bagi_milestone')->nullable();
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE invoice DROP CONSTRAINT invoice_status_check');
            DB::statement("ALTER TABLE invoice ADD CONSTRAINT invoice_status_check CHECK (status IN ('Belum Dibayar', 'Dana Ditahan', 'Dilepas', 'Dikembalikan', 'Dibatalkan', 'Dibagi'))");

            DB::statement('ALTER TABLE laporan_kendala DROP CONSTRAINT laporan_kendala_keputusan_check');
            DB::statement("ALTER TABLE laporan_kendala ADD CONSTRAINT laporan_kendala_keputusan_check CHECK (keputusan IS NULL OR keputusan IN ('Kembalikan Dana', 'Lanjutkan Proyek', 'Bagi Dana'))");
            DB::statement("ALTER TABLE laporan_kendala ADD CONSTRAINT laporan_kendala_bagi_dana_check CHECK (COALESCE(keputusan = 'Bagi Dana', false) = (bagi_porsi_freelancer IS NOT NULL AND bagi_biaya_freelancer IS NOT NULL AND bagi_porsi_klien IS NOT NULL AND bagi_milestone IS NOT NULL) AND (bagi_porsi_freelancer IS NULL OR (bagi_porsi_freelancer > 0 AND bagi_biaya_freelancer >= 0 AND bagi_porsi_klien > 0)))");
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE laporan_kendala DROP CONSTRAINT laporan_kendala_bagi_dana_check');
            DB::statement('ALTER TABLE laporan_kendala DROP CONSTRAINT laporan_kendala_keputusan_check');
            DB::statement("ALTER TABLE laporan_kendala ADD CONSTRAINT laporan_kendala_keputusan_check CHECK (keputusan IS NULL OR keputusan IN ('Kembalikan Dana', 'Lanjutkan Proyek'))");

            DB::statement('ALTER TABLE invoice DROP CONSTRAINT invoice_status_check');
            DB::statement("ALTER TABLE invoice ADD CONSTRAINT invoice_status_check CHECK (status IN ('Belum Dibayar', 'Dana Ditahan', 'Dilepas', 'Dikembalikan', 'Dibatalkan'))");
        }

        Schema::table('laporan_kendala', function (Blueprint $table) {
            $table->dropColumn(['bagi_porsi_freelancer', 'bagi_biaya_freelancer', 'bagi_porsi_klien', 'bagi_milestone']);
        });
    }
};
