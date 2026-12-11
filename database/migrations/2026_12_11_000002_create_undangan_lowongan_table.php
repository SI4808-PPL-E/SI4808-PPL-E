<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('undangan_lowongan', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('lowongan_id')->constrained('lowongan')->cascadeOnDelete();
            $table->foreignId('klien_profile_id')->constrained('klien_profiles')->cascadeOnDelete();
            $table->foreignId('freelancer_profile_id')->constrained('freelancer_profiles')->cascadeOnDelete();
            $table->text('pesan');
            $table->string('status', 20)->default('Menunggu');
            $table->text('alasan_tolak')->nullable();
            $table->timestamp('waktu_respons')->nullable();
            $table->timestamps();

            $table->index('lowongan_id', 'undangan_lowongan_lowongan_id_index');
            $table->index('klien_profile_id', 'undangan_lowongan_klien_profile_id_index');
            $table->index('freelancer_profile_id', 'undangan_lowongan_freelancer_profile_id_index');
            $table->index(
                ['freelancer_profile_id', 'status'],
                'undangan_lowongan_freelancer_status_index'
            );
        });

        DB::statement(
            "CREATE UNIQUE INDEX undangan_lowongan_menunggu_unique
            ON undangan_lowongan (lowongan_id, freelancer_profile_id)
            WHERE status = 'Menunggu'"
        );
    }

    public function down(): void
    {
        DB::statement('DROP INDEX IF EXISTS undangan_lowongan_menunggu_unique');
        Schema::dropIfExists('undangan_lowongan');
    }
};
