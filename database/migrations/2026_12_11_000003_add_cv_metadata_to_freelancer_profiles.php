<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('freelancer_profiles', function (Blueprint $table): void {
            $table->string('cv_path')->nullable();
            $table->string('cv_nama_asli')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('freelancer_profiles', function (Blueprint $table): void {
            $table->dropColumn(['cv_path', 'cv_nama_asli']);
        });
    }
};
