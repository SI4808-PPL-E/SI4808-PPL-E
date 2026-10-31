<?php

declare(strict_types=1);

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     *
     * Policy TIDAK didaftarkan manual di sini (HOTSPOT). Laravel menemukan
     * policy otomatis selama mengikuti konvensi nama:
     *   - App\Policies\{NamaModel}Policy
     *   - App\Modules\{Modul}\Policies\{NamaModel}Policy
     * Contoh: App\Modules\Proyek\Models\Proyek
     *         -> App\Modules\Proyek\Policies\ProyekPolicy
     */
    public function boot(): void
    {
        //
    }
}
