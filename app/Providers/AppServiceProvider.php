<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Schema;
use App\Services\AuthServices\AuthService;
use App\Services\AuthServices\AuthServiceImpl;
use App\Services\ProductServices\ProductService;
use App\Services\ProductServices\ProductServiceImpl;
use App\Services\VendorServices\VendorService;
use App\Services\VendorServices\VendorServiceImpl;
use App\Services\OrderService\OrderService;
use App\Services\OrderService\OrderServiceImpl;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(AuthService::class, AuthServiceImpl::class);
        $this->app->bind(VendorService::class, VendorServiceImpl::class);
        $this->app->bind(ProductService::class, ProductServiceImpl::class);
        $this->app->bind(OrderService::class, OrderServiceImpl::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Schema::defaultStringLength(191);
    }
}
