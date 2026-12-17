<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Revisi PBI-M6-03 (KE-23) — Arsip tagihan escrow.
 *
 * Kolom eksplisit, bukan SoftDeletes: global scope SoftDeletes akan membuat rincian
 * tagihan 404 dan ikut menyaring query modul lain yang membaca invoice.
 * Arsip hanya menyembunyikan dari daftar Klien dan daftar default Admin.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('invoice', function (Blueprint $table) {
            $table->timestamp('diarsipkan_pada')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('invoice', function (Blueprint $table) {
            $table->dropColumn('diarsipkan_pada');
        });
    }
};
