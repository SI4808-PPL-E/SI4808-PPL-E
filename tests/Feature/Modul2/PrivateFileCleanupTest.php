<?php

declare(strict_types=1);

namespace Tests\Feature\Modul2;

use App\Modules\Shared\Models\PrivateFileDeletion;
use App\Modules\Shared\Services\PrivateFileCleanupService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Tests\TestCase;

class PrivateFileCleanupTest extends TestCase
{
    use RefreshDatabase;

    public function test_cleanup_is_idempotent_when_the_file_is_already_missing(): void
    {
        Storage::fake('local');
        $service = app(PrivateFileCleanupService::class);
        $deletion = $service->enqueue('cv/1/missing.pdf');

        $service->process($deletion);

        $this->assertDatabaseMissing('private_file_deletions', ['id' => $deletion->id]);
    }

    public function test_failed_delete_is_persisted_and_a_later_retry_removes_the_file(): void
    {
        $service = app(PrivateFileCleanupService::class);
        $deletion = $service->enqueue('cv/1/retry.pdf');
        $disk = \Mockery::mock();
        $disk->shouldReceive('exists')->twice()->andReturn(true);
        $disk->shouldReceive('delete')->twice()->andReturn(false, true);
        Storage::shouldReceive('disk')->with('local')->twice()->andReturn($disk);

        try {
            $service->process($deletion);
            $this->fail('Expected file deletion to fail.');
        } catch (RuntimeException) {
            $this->assertDatabaseHas('private_file_deletions', [
                'id' => $deletion->id,
                'attempts' => 1,
            ]);
            $this->assertNotNull(PrivateFileDeletion::query()->findOrFail($deletion->id)->last_error);
        }

        $this->assertSame(1, $service->retryPending());
        $this->assertDatabaseMissing('private_file_deletions', ['id' => $deletion->id]);
    }
}
