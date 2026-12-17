<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public $withinTransaction = false;

    public function up(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('CREATE INDEX CONCURRENTLY idx_lamaran_lowongan_id ON lamaran (lowongan_id)');

            return;
        }

        Schema::table('lamaran', fn (Blueprint $table) => $table->index('lowongan_id', 'idx_lamaran_lowongan_id'));
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('DROP INDEX CONCURRENTLY idx_lamaran_lowongan_id');

            return;
        }

        Schema::table('lamaran', fn (Blueprint $table) => $table->dropIndex('idx_lamaran_lowongan_id'));
    }
};
