<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\VendorController;
use App\Http\Controllers\Api\OrderController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('/signup', [AuthController::class, 'signup']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/profile', [AuthController::class, 'getProfile']);
    });
});

Route::middleware(['auth:sanctum', 'role:vendor'])->group(function () {
    Route::prefix('vendor')->controller(VendorController::class)->group(function () {
        Route::post('/', 'create');
        Route::get('/', 'list');
        Route::get('/{id}', 'show');
        Route::put('/{id}', 'update');
        Route::delete('/{id}', 'delete');
    });
    Route::prefix('products')->controller(ProductController::class)->group(function () {
        Route::post('/', 'create');
        Route::get('/', 'list');
        Route::get('/{id}', 'show');
        Route::put('/{id}', 'update');
        Route::delete('/{id}', 'delete');
        Route::get('/vendor/{vendor_id}', 'getByVendor');
    });
});

Route::middleware(['auth:sanctum', 'role:customer'])->prefix('customer')->group(function () {
    Route::get('/activeVendors', [VendorController::class, 'activeVendors']);
    Route::get('/getProductsByVendor/{vendor_id}', [ProductController::class, 'getActiveProducts']);
    Route::post('/createOrder', [OrderController::class, 'createOrder']);
});

Route::middleware(['auth:sanctum', 'role:customer'])->group(function () {
    Route::post('/orders', [OrderController::class, 'createOrder']);
    Route::get('/getOrders', [OrderController::class, 'getOrders']);
    Route::post('/{order_id}/cancel', [OrderController::class, 'cancelOrder']);
});

Route::middleware(['auth:sanctum', 'role:delivery_partner'])->prefix('delivery-partner')->group(function () {
    Route::get('/orders/available', [OrderController::class, 'availableOrders']);
    Route::get('/orders/assigned', [OrderController::class, 'assignedOrders']);
    Route::post('/orders/{order_id}/accept', [OrderController::class, 'acceptOrder']);
    Route::patch('/orders/{order_id}/status', [OrderController::class, 'updateStatus']);
});