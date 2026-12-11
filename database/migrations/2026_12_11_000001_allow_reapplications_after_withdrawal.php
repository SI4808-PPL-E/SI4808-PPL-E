<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const ACTIVE_APPLICATION_INDEX = 'lamaran_lowongan_id_freelancer_profile_active_unique';

    public function up(): void
    {
        Schema::table('lamaran', function (Blueprint $table): void {
            $table->dropUnique('lamaran_lowongan_id_freelancer_profile_id_unique');
        });

        DB::statement(
            'CREATE UNIQUE INDEX '.self::ACTIVE_APPLICATION_INDEX.
            " ON lamaran (lowongan_id, freelancer_profile_id) WHERE status <> 'Ditarik'"
        );
    }

    public function down(): void
    {
        $hasMultipleAttempts = DB::table('lamaran')
            ->select('lowongan_id', 'freelancer_profile_id')
            ->groupBy('lowongan_id', 'freelancer_profile_id')
            ->havingRaw('COUNT(*) > 1')
            ->exists();

        if ($hasMultipleAttempts) {
            throw new RuntimeException(
                'Cannot restore the one-attempt unique index while withdrawn application history exists.'
            );
        }

        DB::statement('DROP INDEX '.self::ACTIVE_APPLICATION_INDEX);

        Schema::table('lamaran', function (Blueprint $table): void {
            $table->unique(['lowongan_id', 'freelancer_profile_id']);
        });
    }
};
