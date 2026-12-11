<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * PBI-M6-03 (KE-23) — Tagihan escrow (invoice), relasi 1:1 dengan proyek.
 * Seluruh nominal NUMERIC(15,2); persentase biaya disimpan sebagai snapshot
 * saat tagihan terbit agar rincian tidak berubah ketika konfigurasi diubah.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('invoice', function (Blueprint $table) {
            $table->id();
            // RESTRICT: jejak transaksi tidak ikut terhapus (usulan 00-integrasi §2, menunggu review PIC).
            $table->foreignId('proyek_id')->unique()->constrained('proyek')->restrictOnDelete();
            $table->decimal('nominal_proyek', 15, 2);
            $table->decimal('persen_biaya_klien', 5, 2);
            $table->decimal('biaya_klien', 15, 2);
            $table->decimal('persen_biaya_freelancer', 5, 2);
            $table->decimal('biaya_freelancer', 15, 2);
            $table->decimal('total', 15, 2);
            $table->timestamp('jatuh_tempo');
            $table->timestamp('waktu_bayar')->nullable();
            $table->timestamp('waktu_lepas')->nullable();
            $table->timestamp('waktu_kembali')->nullable();
            $table->timestamp('waktu_batal')->nullable();
            $table->string('status', 20)->default('Belum Dibayar');
            $table->timestamps();

            $table->index(['status', 'jatuh_tempo']);
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE invoice ADD CONSTRAINT invoice_status_check CHECK (status IN ('Belum Dibayar', 'Dana Ditahan', 'Dilepas', 'Dikembalikan', 'Dibatalkan'))");
            DB::statement('ALTER TABLE invoice ADD CONSTRAINT invoice_nominal_check CHECK (nominal_proyek > 0 AND biaya_klien >= 0 AND biaya_freelancer >= 0)');
            DB::statement('ALTER TABLE invoice ADD CONSTRAINT invoice_persen_check CHECK (persen_biaya_klien BETWEEN 0 AND 100 AND persen_biaya_freelancer BETWEEN 0 AND 100)');
            DB::statement('ALTER TABLE invoice ADD CONSTRAINT invoice_total_check CHECK (total = nominal_proyek + biaya_klien)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('invoice');
    }
};
