<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rencana_kerja', function (Blueprint $table) {
            $table->id();
            $table->foreignId('proyek_id')->unique()->constrained('proyek')->cascadeOnDelete();
            $table->string('jenis', 30);
            $table->text('hasil_utama');
            $table->text('batas_lingkup')->nullable();
            $table->text('acuan')->nullable();
            $table->string('status', 20)->default('Draf');
            $table->json('item');
            $table->timestamp('diterapkan_pada')->nullable();
            $table->timestamps();
        });

        Schema::table('milestone', function (Blueprint $table) {
            $table->text('kriteria_penerimaan')->nullable();
            $table->text('panduan_bukti')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('milestone', function (Blueprint $table) {
            $table->dropColumn(['kriteria_penerimaan', 'panduan_bukti']);
        });
        Schema::dropIfExists('rencana_kerja');
    }
};
