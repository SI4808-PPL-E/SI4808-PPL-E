<?php

namespace App\Providers;

use App\Modules\Proyek\Models\Milestone;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Proyek\Policies\MilestonePolicy;
use App\Modules\Proyek\Policies\ProyekPolicy;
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
        Gate::policy(Proyek::class, ProyekPolicy::class);
        Gate::policy(Milestone::class, MilestonePolicy::class);
    }
}
