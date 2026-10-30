<?php

declare(strict_types=1);

namespace App\Providers;

use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\PengalamanKerja;
use App\Modules\Profil\Models\Portofolio;
use App\Modules\Profil\Models\RiwayatPendidikan;
use App\Policies\FreelancerProfilePolicy;
use App\Policies\PengalamanKerjaPolicy;
use App\Policies\PortofolioPolicy;
use App\Policies\RiwayatPendidikanPolicy;
use Illuminate\Support\Facades\Gate;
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
     */
    public function boot(): void
    {
        Gate::policy(FreelancerProfile::class, FreelancerProfilePolicy::class);
        Gate::policy(RiwayatPendidikan::class, RiwayatPendidikanPolicy::class);
        Gate::policy(PengalamanKerja::class, PengalamanKerjaPolicy::class);
        Gate::policy(Portofolio::class, PortofolioPolicy::class);
    }
}
