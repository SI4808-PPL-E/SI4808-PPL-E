<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('dokumen_verifikasi', function (Blueprint $table): void {
            $table->timestamp('kedaluwarsa_ditandai_pada')->nullable();
            $table->timestamp('lewat_retensi_ditandai_pada')->nullable();

            $table->index('kedaluwarsa_ditandai_pada', 'dokumen_verifikasi_kedaluwarsa_marker_idx');
            $table->index('lewat_retensi_ditandai_pada', 'dokumen_verifikasi_retensi_marker_idx');
        });
    }

    public function down(): void
    {
        Schema::table('dokumen_verifikasi', function (Blueprint $table): void {
            $table->dropIndex('dokumen_verifikasi_kedaluwarsa_marker_idx');
            $table->dropIndex('dokumen_verifikasi_retensi_marker_idx');
            $table->dropColumn(['kedaluwarsa_ditandai_pada', 'lewat_retensi_ditandai_pada']);
        });
    }
};
