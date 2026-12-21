<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('rencana_kerja', function (Blueprint $table): void {
            $table->text('catatan_revisi')->nullable()->after('status');
        });
    }

    public function down(): void
    {
        Schema::table('rencana_kerja', function (Blueprint $table): void {
            $table->dropColumn('catatan_revisi');
        });
    }
};
