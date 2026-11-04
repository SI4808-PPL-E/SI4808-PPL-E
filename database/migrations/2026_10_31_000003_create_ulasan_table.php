<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('ulasan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('proyek_id')
                ->constrained('proyek')
                ->cascadeOnDelete();
            $table->foreignId('pemberi_id')
                ->constrained('users')
                ->cascadeOnDelete();
            $table->foreignId('penerima_id')
                ->constrained('users')
                ->cascadeOnDelete();
            $table->unsignedTinyInteger('rating');
            $table->text('komentar');
            $table->timestamps();
            $table->softDeletes();

            // Maksimal 1 ulasan per pemberi per proyek, termasuk yang sudah dimoderasi (soft delete).
            $table->unique(['proyek_id', 'pemberi_id']);
            $table->index('penerima_id');
        });

        // Test memakai SQLite (phpunit.xml) yang tidak mendukung ALTER TABLE ADD CONSTRAINT.
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE ulasan ADD CONSTRAINT ulasan_rating_check CHECK (rating BETWEEN 1 AND 5)');
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ulasan');
    }
};
