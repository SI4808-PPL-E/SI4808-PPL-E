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
        $this->jalankanPerubahan(function (): void {
            $tidakValid = DB::table('diskusi_proyek as balasan')
                ->leftJoin('diskusi_proyek as induk', 'induk.id', '=', 'balasan.parent_id')
                ->whereNotNull('balasan.parent_id')
                ->where(function ($query): void {
                    $query->whereNull('induk.id')->orWhereColumn('induk.proyek_id', '<>', 'balasan.proyek_id');
                })
                ->count();

            if ($tidakValid > 0) {
                throw new RuntimeException("FK Diskusi dibatalkan: {$tidakValid} balasan memiliki induk yang hilang atau dari proyek lain.");
            }

            Schema::table('diskusi_proyek', function (Blueprint $table): void {
                $table->unique(['proyek_id', 'id']);
            });

            Schema::table('diskusi_proyek', function (Blueprint $table): void {
                $table->dropForeign(['parent_id']);
                $table->foreign(['proyek_id', 'parent_id'])
                    ->references(['proyek_id', 'id'])->on('diskusi_proyek')->cascadeOnDelete();
            });
        });
    }

    public function down(): void
    {
        $this->jalankanPerubahan(function (): void {
            Schema::table('diskusi_proyek', function (Blueprint $table): void {
                $table->dropForeign(['proyek_id', 'parent_id']);
                $table->foreign('parent_id')->references('id')->on('diskusi_proyek')->cascadeOnDelete();
            });

            Schema::table('diskusi_proyek', function (Blueprint $table): void {
                $table->dropUnique(['proyek_id', 'id']);
            });
        });
    }

    private function jalankanPerubahan(Closure $ubah): void
    {
        if (DB::getDriverName() === 'sqlite') {
            // Disable cascades before the atomic rebuild of the self-referencing table.
            if (DB::transactionLevel() !== 0) {
                throw new RuntimeException('Migrasi FK Diskusi SQLite harus dijalankan di luar transaksi yang sudah terbuka.');
            }

            Schema::withoutForeignKeyConstraints(fn () => DB::transaction($ubah));

            return;
        }

        $ubah();
    }
};
