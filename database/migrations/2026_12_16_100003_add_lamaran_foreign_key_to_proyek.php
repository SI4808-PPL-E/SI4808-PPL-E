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
            $yatim = DB::table('proyek')
                ->leftJoin('lamaran', 'lamaran.id', '=', 'proyek.lamaran_id')
                ->whereNotNull('proyek.lamaran_id')
                ->whereNull('lamaran.id')
                ->count();

            if ($yatim > 0) {
                throw new RuntimeException("FK Proyek-Lamaran dibatalkan: {$yatim} proyek merujuk lamaran yang tidak ada.");
            }

            Schema::table('proyek', function (Blueprint $table): void {
                $table->foreign('lamaran_id')->references('id')->on('lamaran')->restrictOnDelete();
            });
        });
    }

    public function down(): void
    {
        $this->jalankanPerubahan(fn () => Schema::table('proyek', fn (Blueprint $table) => $table->dropForeign(['lamaran_id'])));
    }

    private function jalankanPerubahan(Closure $ubah): void
    {
        if (DB::getDriverName() === 'sqlite') {
            // SQLite rebuilds the table. Disable cascades before starting the atomic rebuild.
            if (DB::transactionLevel() !== 0) {
                throw new RuntimeException('Migrasi FK Proyek-Lamaran SQLite harus dijalankan di luar transaksi yang sudah terbuka.');
            }

            Schema::withoutForeignKeyConstraints(fn () => DB::transaction($ubah));

            return;
        }

        $ubah();
    }
};
