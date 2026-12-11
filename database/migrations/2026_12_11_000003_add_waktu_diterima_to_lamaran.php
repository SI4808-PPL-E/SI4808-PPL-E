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
        Schema::table('lamaran', function (Blueprint $table): void {
            $table->timestamp('waktu_diterima')->nullable();
            $table->index(
                ['status', 'waktu_diterima'],
                'lamaran_status_waktu_diterima_index'
            );
        });

        DB::table('lamaran')
            ->where('status', 'Accepted')
            ->whereNull('waktu_diterima')
            ->update(['waktu_diterima' => DB::raw('updated_at')]);
    }

    public function down(): void
    {
        Schema::table('lamaran', function (Blueprint $table): void {
            $table->dropIndex('lamaran_status_waktu_diterima_index');
            $table->dropColumn('waktu_diterima');
        });
    }
};
