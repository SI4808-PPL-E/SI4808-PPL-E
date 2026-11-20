<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dokumen_verifikasi', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pengajuan_verifikasi_id')
                ->constrained('pengajuan_verifikasi')
                ->cascadeOnDelete();
            $table->foreignId('jenis_dokumen_id')
                ->constrained('jenis_dokumen')
                ->restrictOnDelete();
            $table->string('file_path', 500);
            $table->date('kedaluwarsa')->nullable();
            $table->timestamps();

            $table->index('kedaluwarsa');
            $table->index('jenis_dokumen_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dokumen_verifikasi');
    }
};
