<?php

declare(strict_types=1);

// =============================================================================
// Parameter bisnis Modul 6 (sementara).
// TODO: pindahkan ke service pengaturan_sistem setelah PBI-M2-03 (KE-6, Noval)
// digabung ke develop. Kode Modul 6 hanya membaca nilai ini lewat service-nya
// masing-masing (mis. UlasanService::batasHariSunting()), jadi cukup diganti di sana.
// =============================================================================

return [
    'ulasan' => [
        // PBI-M6-02: batas sunting ulasan (hari kalender sejak dikirim)
        'batas_sunting_hari' => (int) env('ULASAN_BATAS_SUNTING_HARI', 7),
    ],
];
