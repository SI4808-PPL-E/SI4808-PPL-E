<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pengajuan_verifikasi', function (Blueprint $table) {
            $table->id();
            $table->foreignId('freelancer_profile_id')
                ->constrained('freelancer_profiles')
                ->cascadeOnDelete();
            $table->string('jalur', 20);
            $table->string('status', 20)->default('Pending');
            $table->text('alasan_penolakan')->nullable();
            $table->foreignId('reviewed_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();
            $table->timestamp('waktu_tinjau')->nullable();
            $table->timestamps();

            $table->index(['status', 'created_at']);
            $table->index('freelancer_profile_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pengajuan_verifikasi');
    }
};
