<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('diskusi_proyek', function (Blueprint $table) {
            $table->id();
            $table->foreignId('proyek_id')->constrained('proyek')->cascadeOnDelete();
            // Kesepakatan tim: user_id merujuk tabel users dengan onDelete restrict
            // (bukan cascade), kepemilikan pesan dicek lewat users.id.
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('parent_id')->nullable()->constrained('diskusi_proyek')->cascadeOnDelete();
            $table->text('pesan');
            $table->timestamps();
            $table->softDeletes();

            // Index kolom filter daftar diskusi: top-level + balasan per proyek.
            // CATATAN: docs/modul-5.md masih menulis kolom `isi`; nama kolom final
            // adalah `pesan` sesuai kesepakatan ERD tim (lihat log PBI-M5-03).
            $table->index(['proyek_id', 'parent_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('diskusi_proyek');
    }
};
