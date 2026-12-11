<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('submission', function (Blueprint $table) {
            $table->id();
            $table->foreignId('milestone_id')->constrained('milestone')->restrictOnDelete();
            $table->string('file_path')->nullable();
            $table->text('tautan')->nullable();
            $table->text('catatan_freelancer')->nullable();
            $table->text('umpan_balik_klien')->nullable();
            $table->timestamps();

            $table->index(['milestone_id', 'id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('submission');
    }
};
