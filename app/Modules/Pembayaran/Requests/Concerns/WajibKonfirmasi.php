<?php

declare(strict_types=1);

namespace App\Modules\Pembayaran\Requests\Concerns;

/**
 * Aturan dan pesan kotak konfirmasi yang sama di Form Request Modul 6.
 */
trait WajibKonfirmasi
{
    /**
     * @return array<string, list<string>>
     */
    private function aturanKonfirmasi(): array
    {
        return ['konfirmasi' => ['required', 'accepted']];
    }

    /**
     * @return array<string, string>
     */
    private function pesanKonfirmasi(string $subjek): array
    {
        return [
            'konfirmasi.required' => "{$subjek} wajib disetujui.",
            'konfirmasi.accepted' => "{$subjek} wajib disetujui.",
        ];
    }
}
