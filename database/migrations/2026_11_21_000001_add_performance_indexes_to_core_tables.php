<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tambahkan index pada seluruh foreign key yang belum terindeks serta
     * composite index pada jalur query panas (PostgreSQL & SQLite safe).
     */
    public function up(): void
    {
        Schema::table('freelancer_profiles', function (Blueprint $table) {
            $table->index('user_id', 'idx_freelancer_profiles_user_id');
            $table->index('tingkat_id', 'idx_freelancer_profiles_tingkat_id');
        });

        Schema::table('klien_profiles', function (Blueprint $table) {
            $table->index('user_id', 'idx_klien_profiles_user_id');
        });

        Schema::table('riwayat_pendidikan', function (Blueprint $table) {
            $table->index('freelancer_profile_id', 'idx_riwayat_pendidikan_freelancer_id');
        });

        Schema::table('pengalaman_kerja', function (Blueprint $table) {
            $table->index('freelancer_profile_id', 'idx_pengalaman_kerja_freelancer_id');
        });

        Schema::table('portofolio', function (Blueprint $table) {
            $table->index('freelancer_profile_id', 'idx_portofolio_freelancer_id');
        });

        Schema::table('lowongan', function (Blueprint $table) {
            $table->index(['klien_profile_id', 'status'], 'idx_lowongan_klien_status');
        });

        Schema::table('lowongan_tersimpan', function (Blueprint $table) {
            $table->index('lowongan_id', 'idx_lowongan_tersimpan_lowongan_id');
        });

        Schema::table('proyek', function (Blueprint $table) {
            $table->index(['freelancer_profile_id', 'status'], 'idx_proyek_freelancer_status');
            $table->index(['klien_profile_id', 'status'], 'idx_proyek_klien_status');
        });

        Schema::table('diskusi_proyek', function (Blueprint $table) {
            $table->index('parent_id', 'idx_diskusi_proyek_parent_id');
            $table->index('user_id', 'idx_diskusi_proyek_user_id');
        });

        Schema::table('ulasan', function (Blueprint $table) {
            $table->index('pemberi_id', 'idx_ulasan_pemberi_id');
        });

        Schema::table('dokumen_verifikasi', function (Blueprint $table) {
            $table->index('pengajuan_verifikasi_id', 'idx_dokumen_verifikasi_pengajuan_id');
        });

        Schema::table('pengajuan_verifikasi', function (Blueprint $table) {
            $table->index('reviewed_by', 'idx_pengajuan_verifikasi_reviewed_by');
        });

        Schema::table('pengumuman', function (Blueprint $table) {
            $table->index('admin_id', 'idx_pengumuman_admin_id');
            $table->index(['status', 'tanggal_mulai', 'tanggal_selesai'], 'idx_pengumuman_status_periode');
        });

        Schema::table('log_aktivitas', function (Blueprint $table) {
            $table->index('user_id', 'idx_log_aktivitas_user_id');
        });
    }

    /**
     * Rollback index performa.
     */
    public function down(): void
    {
        Schema::table('log_aktivitas', function (Blueprint $table) {
            $table->dropIndex('idx_log_aktivitas_user_id');
        });

        Schema::table('pengumuman', function (Blueprint $table) {
            $table->dropIndex('idx_pengumuman_status_periode');
            $table->dropIndex('idx_pengumuman_admin_id');
        });

        Schema::table('pengajuan_verifikasi', function (Blueprint $table) {
            $table->dropIndex('idx_pengajuan_verifikasi_reviewed_by');
        });

        Schema::table('dokumen_verifikasi', function (Blueprint $table) {
            $table->dropIndex('idx_dokumen_verifikasi_pengajuan_id');
        });

        Schema::table('ulasan', function (Blueprint $table) {
            $table->dropIndex('idx_ulasan_pemberi_id');
        });

        Schema::table('diskusi_proyek', function (Blueprint $table) {
            $table->dropIndex('idx_diskusi_proyek_user_id');
            $table->dropIndex('idx_diskusi_proyek_parent_id');
        });

        Schema::table('proyek', function (Blueprint $table) {
            $table->dropIndex('idx_proyek_klien_status');
            $table->dropIndex('idx_proyek_freelancer_status');
        });

        Schema::table('lowongan_tersimpan', function (Blueprint $table) {
            $table->dropIndex('idx_lowongan_tersimpan_lowongan_id');
        });

        Schema::table('lowongan', function (Blueprint $table) {
            $table->dropIndex('idx_lowongan_klien_status');
        });

        Schema::table('portofolio', function (Blueprint $table) {
            $table->dropIndex('idx_portofolio_freelancer_id');
        });

        Schema::table('pengalaman_kerja', function (Blueprint $table) {
            $table->dropIndex('idx_pengalaman_kerja_freelancer_id');
        });

        Schema::table('riwayat_pendidikan', function (Blueprint $table) {
            $table->dropIndex('idx_riwayat_pendidikan_freelancer_id');
        });

        Schema::table('klien_profiles', function (Blueprint $table) {
            $table->dropIndex('idx_klien_profiles_user_id');
        });

        Schema::table('freelancer_profiles', function (Blueprint $table) {
            $table->dropIndex('idx_freelancer_profiles_tingkat_id');
            $table->dropIndex('idx_freelancer_profiles_user_id');
        });
    }
};
