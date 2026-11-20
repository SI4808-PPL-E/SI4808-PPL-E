<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('jenis_dokumen', function (Blueprint $table) {
            $table->id();
            $table->string('nama', 100);
            $table->string('jalur', 20);
            $table->boolean('wajib')->default(false);
            $table->string('kelompok_alternatif', 100)->nullable();
            $table->boolean('aktif')->default(true);
            $table->timestamps();

            $table->unique(['jalur', 'nama']);
            $table->index(['jalur', 'aktif']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('jenis_dokumen');
    }
};
