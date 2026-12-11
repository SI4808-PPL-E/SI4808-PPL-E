<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * PBI-M6-04 (KE-27) — Riwayat mutasi dompet (kredit pelepasan dana, debit tarik saldo).
 *
 * invoice_id UNIK: satu tagihan hanya dapat menghasilkan satu mutasi, sebagai pengaman
 * tingkat database terhadap pelepasan dana ganda (NULL untuk penarikan tidak dibatasi).
 * invoice_id RESTRICT agar jejak transaksi tidak hilang.
 */
return new class extends Migration
{
    /**
     * Membuat tabel mutasi_dompet beserta constraint nominal dan tipe.
     */
    public function up(): void
    {
        Schema::create('mutasi_dompet', function (Blueprint $table) {
            $table->id();
            $table->foreignId('dompet_id')->constrained('dompet')->cascadeOnDelete();
            $table->foreignId('invoice_id')->nullable()->unique()->constrained('invoice')->restrictOnDelete();
            $table->string('tipe', 10);
            $table->decimal('nominal', 15, 2);
            $table->decimal('saldo_sesudah', 15, 2);
            $table->string('keterangan', 255);
            $table->timestamps();

            $table->index(['dompet_id', 'id']);
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE mutasi_dompet ADD CONSTRAINT mutasi_dompet_tipe_check CHECK (tipe IN ('kredit', 'debit'))");
            DB::statement('ALTER TABLE mutasi_dompet ADD CONSTRAINT mutasi_dompet_nominal_check CHECK (nominal > 0 AND saldo_sesudah >= 0)');
        }
    }

    /**
     * Menghapus tabel mutasi_dompet.
     */
    public function down(): void
    {
        Schema::dropIfExists('mutasi_dompet');
    }
};
