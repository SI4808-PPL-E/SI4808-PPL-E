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
        Schema::create('proyek', function (Blueprint $table) {
            $table->id();
            // Catatan PBI-M5-01: lamaran_id dibuat nullable & unique tanpa foreign key constraint
            // karena tabel lamaran (Modul 4 - Dimas) belum digabung ke branch develop.
            // Setelah tabel lamaran masuk, kolom ini wajib diubah menjadi NOT NULL dan ditambahkan FK constraint.
            $table->unsignedBigInteger('lamaran_id')->nullable()->unique();
            $table->foreignId('klien_profile_id')->constrained('klien_profiles')->cascadeOnDelete();
            $table->foreignId('freelancer_profile_id')->constrained('freelancer_profiles')->cascadeOnDelete();
            $table->string('status', 30)->default('Menunggu Pendanaan');
            $table->timestamp('tgl_mulai')->nullable();
            $table->timestamp('tgl_selesai')->nullable();
            $table->timestamp('dibatalkan_at')->nullable();
            $table->text('alasan_batal')->nullable();
            $table->decimal('harga_disepakati', 15, 2);
            $table->timestamps();

            $table->index('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('proyek');
    }
};
