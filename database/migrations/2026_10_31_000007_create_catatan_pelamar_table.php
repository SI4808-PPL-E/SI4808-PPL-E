<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('catatan_pelamar', function (Blueprint $table) {
            $table->id();
            $table->bigInteger('lamaran_id');
            $table->bigInteger('klien_profile_id');
            $table->text('isi');
            $table->timestamp('waktu_ubah')->nullable();
            $table->timestamps();

            $table->foreign('lamaran_id')
                ->references('id')
                ->on('lamaran')
                ->restrictOnDelete();
            $table->foreign('klien_profile_id')
                ->references('id')
                ->on('klien_profiles')
                ->restrictOnDelete();

            $table->index('lamaran_id');
            $table->index('klien_profile_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('catatan_pelamar');
    }
};
