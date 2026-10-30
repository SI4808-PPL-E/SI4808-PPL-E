<?php

declare(strict_types=1);

namespace App\Modules\Shared\Services;

/**
 * Service untuk mencatat log aktivitas / jejak audit (NFR-12 & Aturan Keras #8).
 * Alias / wrapper identik dengan AuditLogService.
 */
class LogAktivitasService extends AuditLogService {}
