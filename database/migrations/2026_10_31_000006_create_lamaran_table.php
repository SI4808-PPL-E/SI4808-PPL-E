<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lamaran', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('lowongan_id'); // TODO-FK-LOWONGAN: add FK after Modul 3 migration is available.
            $table->foreignId('freelancer_profile_id')
                ->constrained('freelancer_profiles')
                ->restrictOnDelete();
            $table->text('proposal');
            $table->decimal('penawaran_harga', 15, 2);
            $table->integer('estimasi_hari');
            $table->string('status', 30)->default('Dikirim');
            $table->timestamp('waktu_tinjau')->nullable();
            $table->timestamp('waktu_konfirmasi')->nullable();
            $table->timestamp('waktu_penarikan')->nullable();
            $table->timestamps();

            $table->unique(['lowongan_id', 'freelancer_profile_id']);
            $table->index(['freelancer_profile_id', 'created_at']);
            $table->index(['freelancer_profile_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lamaran');
    }
};
