<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * PBI-M6-04 (KE-27) — Dompet virtual Freelancer, relasi 1:1 dengan freelancer_profiles.
 *
 * Saldo NUMERIC(15,2) dan tidak boleh negatif (CHECK di PostgreSQL). Freelancer yang
 * sudah ada diberi dompet saldo 0 (backfill); Freelancer baru dibuat lazy oleh
 * DompetService::dompetUntuk() sehingga PBI ini tidak mengubah modul lain.
 * Hapus akun Freelancer ikut menghapus dompet (CASCADE) agar penghapusan akun tidak gagal.
 */
return new class extends Migration
{
    /**
     * Membuat tabel dompet dan mengisi dompet saldo 0 untuk Freelancer yang sudah ada.
     */
    public function up(): void
    {
        Schema::create('dompet', function (Blueprint $table) {
            $table->id();
            $table->foreignId('freelancer_profile_id')->unique()->constrained('freelancer_profiles')->cascadeOnDelete();
            $table->decimal('saldo', 15, 2)->default(0);
            $table->timestamps();
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE dompet ADD CONSTRAINT dompet_saldo_check CHECK (saldo >= 0)');
        }

        DB::statement(
            'INSERT INTO dompet (freelancer_profile_id, saldo, created_at, updated_at) '
            .'SELECT fp.id, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM freelancer_profiles fp '
            .'WHERE NOT EXISTS (SELECT 1 FROM dompet d WHERE d.freelancer_profile_id = fp.id)'
        );
    }

    /**
     * Menghapus tabel dompet.
     */
    public function down(): void
    {
        Schema::dropIfExists('dompet');
    }
};
