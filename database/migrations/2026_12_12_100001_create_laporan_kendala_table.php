<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * PBI-M6-05 (KE-28) — Laporan kendala proyek dan keputusan Admin (UC-31, UC-32).
 *
 * - proyek_id RESTRICT: jejak sengketa tidak ikut terhapus (sama dengan invoice).
 * - pelapor_id CASCADE: mengikuti preseden dompet agar hapus akun tidak gagal (menunggu keputusan PM).
 * - Indeks unik parsial: satu proyek hanya boleh punya satu laporan aktif (Dilaporkan/Diproses).
 *   SQLite dan PostgreSQL mendukung indeks parsial.
 */
return new class extends Migration
{
    /**
     * Membuat tabel laporan_kendala beserta indeks dan constraint.
     */
    public function up(): void
    {
        Schema::create('laporan_kendala', function (Blueprint $table) {
            $table->id();
            $table->foreignId('proyek_id')->constrained('proyek')->restrictOnDelete();
            $table->foreignId('pelapor_id')->constrained('users')->cascadeOnDelete();
            $table->string('kategori', 40);
            $table->text('deskripsi');
            $table->text('tanggapan_admin')->nullable();
            $table->string('keputusan', 20)->nullable();
            $table->string('status', 20)->default('Dilaporkan');
            $table->timestamps();

            $table->index(['status', 'created_at']);
            $table->index('proyek_id');
        });

        if (in_array(DB::getDriverName(), ['sqlite', 'pgsql'], true)) {
            DB::statement("CREATE UNIQUE INDEX laporan_kendala_satu_aktif_per_proyek ON laporan_kendala (proyek_id) WHERE status IN ('Dilaporkan', 'Diproses')");
        }

        if (DB::getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE laporan_kendala ADD CONSTRAINT laporan_kendala_status_check CHECK (status IN ('Dilaporkan', 'Diproses', 'Selesai'))");
            DB::statement("ALTER TABLE laporan_kendala ADD CONSTRAINT laporan_kendala_keputusan_check CHECK (keputusan IS NULL OR keputusan IN ('Kembalikan Dana', 'Lanjutkan Proyek'))");
            DB::statement("ALTER TABLE laporan_kendala ADD CONSTRAINT laporan_kendala_kategori_check CHECK (kategori IN ('Kualitas Hasil Kerja', 'Keterlambatan Pengerjaan', 'Komunikasi', 'Ketidaksesuaian Lingkup', 'Lainnya'))");
            DB::statement("ALTER TABLE laporan_kendala ADD CONSTRAINT laporan_kendala_keputusan_selesai_check CHECK ((status = 'Selesai') = (keputusan IS NOT NULL AND tanggapan_admin IS NOT NULL))");
        }
    }

    /**
     * Menghapus tabel laporan_kendala (indeks dan constraint ikut terhapus).
     */
    public function down(): void
    {
        Schema::dropIfExists('laporan_kendala');
    }
};
