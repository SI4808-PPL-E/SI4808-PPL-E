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
        Schema::create('lowongan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('klien_profile_id')->constrained('klien_profiles')->cascadeOnDelete();
            $table->foreignId('kategori_id')->constrained('kategori_keahlian')->restrictOnDelete();
            $table->string('mode', 20); // Freelance, Karier
            $table->string('judul');
            $table->text('deskripsi');
            $table->decimal('anggaran_min', 15, 2);
            $table->decimal('anggaran_maks', 15, 2);
            $table->date('tenggat');
            $table->string('status', 20)->default('draf'); // draf, aktif, ditutup, dibatalkan
            $table->timestamp('waktu_terbit')->nullable();
            $table->timestamps();
            $table->softDeletes();

            // Indeks optimasi pencarian sesuai spesifikasi UC-13
            $table->index('judul');
            $table->index('mode');
            $table->index('kategori_id');
            $table->index('status');
            $table->index(['mode', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('lowongan');
    }
};
