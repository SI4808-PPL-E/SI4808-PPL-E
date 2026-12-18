<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('submission', function (Blueprint $table) {
            $table->timestampTz('diterima_klien_pada')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('submission', function (Blueprint $table) {
            $table->dropColumn('diterima_klien_pada');
        });
    }
};
