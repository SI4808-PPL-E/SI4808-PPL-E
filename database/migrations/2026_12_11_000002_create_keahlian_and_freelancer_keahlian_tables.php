<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('keahlian', function (Blueprint $table): void {
            $table->id();
            $table->string('nama', 100)->unique();
            $table->boolean('aktif')->default(true);
            $table->timestamps();

            $table->index('aktif');
        });

        Schema::create('freelancer_keahlian', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('freelancer_profile_id')
                ->constrained('freelancer_profiles')
                ->cascadeOnDelete();
            $table->foreignId('keahlian_id')
                ->constrained('keahlian')
                ->restrictOnDelete();
            $table->timestamps();

            $table->unique(['freelancer_profile_id', 'keahlian_id']);
            $table->index('freelancer_profile_id');
            $table->index('keahlian_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('freelancer_keahlian');
        Schema::dropIfExists('keahlian');
    }
};
