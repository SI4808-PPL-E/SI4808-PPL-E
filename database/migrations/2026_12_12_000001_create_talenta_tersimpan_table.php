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
        Schema::create('talenta_tersimpan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('klien_profile_id')
                ->constrained('klien_profiles')
                ->cascadeOnDelete();
            $table->foreignId('freelancer_profile_id')
                ->constrained('freelancer_profiles')
                ->cascadeOnDelete();
            $table->text('catatan')->nullable();
            $table->timestamps();

            $table->index('klien_profile_id');
            $table->index('freelancer_profile_id');
            $table->unique(['klien_profile_id', 'freelancer_profile_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('talenta_tersimpan');
    }
};
