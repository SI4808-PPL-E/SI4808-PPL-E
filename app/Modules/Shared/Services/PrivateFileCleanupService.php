<?php

declare(strict_types=1);

namespace App\Modules\Shared\Services;

use App\Modules\Shared\Models\PrivateFileDeletion;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

class PrivateFileCleanupService
{
    public function enqueueAfterCommitCleanup(string $path): void
    {
        $deletion = $this->enqueue($path);

        DB::afterCommit(function () use ($deletion): void {
            try {
                $this->process($deletion);
            } catch (Throwable $exception) {
                report($exception);
            }
        });
    }

    public function discardUncommittedUpload(string $path): void
    {
        try {
            if (Storage::disk('local')->delete($path)) {
                return;
            }
        } catch (Throwable $exception) {
            report($exception);
        }

        try {
            $this->enqueue($path);
        } catch (Throwable $exception) {
            report($exception);
        }
    }

    public function enqueue(string $path): PrivateFileDeletion
    {
        return PrivateFileDeletion::query()->firstOrCreate([
            'disk' => 'local',
            'file_path' => $path,
        ]);
    }

    public function process(PrivateFileDeletion|int $deletion): void
    {
        $id = $deletion instanceof PrivateFileDeletion ? $deletion->getKey() : $deletion;

        $error = DB::transaction(function () use ($id): ?string {
            $record = PrivateFileDeletion::query()
                ->whereKey($id)
                ->lockForUpdate()
                ->first();

            if ($record === null) {
                return null;
            }

            if ($record->disk !== 'local') {
                throw new RuntimeException('Cleanup hanya diizinkan pada disk privat local.');
            }

            $disk = Storage::disk($record->disk);

            try {
                if ($disk->exists($record->file_path) && ! $disk->delete($record->file_path)) {
                    throw new RuntimeException('Storage menolak penghapusan berkas.');
                }

                $record->delete();

                return null;
            } catch (Throwable $exception) {
                $record->increment('attempts');
                $record->forceFill([
                    'last_error' => Str::limit($exception->getMessage(), 1000),
                ])->save();

                return $exception->getMessage();
            }
        });

        if ($error !== null) {
            throw new RuntimeException(
                'Berkas privat belum terhapus. Cleanup tersimpan dan akan dicoba ulang: '.$error
            );
        }
    }

    public function retryPending(): int
    {
        $attempted = 0;
        $failed = 0;

        PrivateFileDeletion::query()
            ->orderBy('id')
            ->chunkById(50, function ($records) use (&$attempted, &$failed): void {
                foreach ($records as $record) {
                    $attempted++;

                    try {
                        $this->process($record);
                    } catch (RuntimeException) {
                        $failed++;
                    }
                }
            });

        if ($failed > 0) {
            throw new RuntimeException("Cleanup mencoba {$attempted} berkas; {$failed} masih gagal.");
        }

        return $attempted;
    }
}
