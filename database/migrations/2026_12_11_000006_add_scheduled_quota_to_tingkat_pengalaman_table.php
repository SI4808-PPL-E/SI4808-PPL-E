<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tingkat_pengalaman', function (Blueprint $table): void {
            $table->unsignedInteger('kuota_berikutnya')->nullable();
            $table->dateTimeTz('berlaku_mulai')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('tingkat_pengalaman', function (Blueprint $table): void {
            $table->dropColumn(['kuota_berikutnya', 'berlaku_mulai']);
        });
    }
};
