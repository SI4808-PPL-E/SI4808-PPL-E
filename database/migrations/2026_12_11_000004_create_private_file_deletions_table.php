<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('private_file_deletions', function (Blueprint $table): void {
            $table->id();
            $table->string('disk', 50)->default('local');
            $table->string('file_path')->unique();
            $table->unsignedInteger('attempts')->default(0);
            $table->text('last_error')->nullable();
            $table->timestamps();

            $table->index(['disk', 'id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('private_file_deletions');
    }
};
