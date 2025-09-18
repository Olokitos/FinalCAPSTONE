<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\WardrobeController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\WeatherController;
use App\Http\Controllers\UserPreferencesController;
use App\Http\Controllers\TrendsController;
use App\Http\Controllers\UserProfileController;
use App\Http\Controllers\RealTimeTrendsController;
use App\Http\Controllers\MarketplaceController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\PurchaseController;

Route::get('/', function () {
    return view('welcome');
});

// Auth routes
Route::post('/api/register', [AuthController::class, 'register']);
Route::post('/api/login', [AuthController::class, 'login']);
Route::post('/api/logout', [AuthController::class, 'logout']);
Route::get('/api/user', [AuthController::class, 'user']);

// Wardrobe Routes
Route::middleware('auth')->group(function () {
    Route::get('/api/wardrobe', [WardrobeController::class, 'index']);
    Route::post('/api/wardrobe', [WardrobeController::class, 'store']);
    Route::get('/api/wardrobe/{id}', [WardrobeController::class, 'show']);
    Route::put('/api/wardrobe/{id}', [WardrobeController::class, 'update']);
    Route::delete('/api/wardrobe/{id}', [WardrobeController::class, 'destroy']);
});

// Contact Route
Route::post('/api/contact', [ContactController::class, 'send']);

// Weather proxy routes
Route::get('/api/weather', [WeatherController::class, 'current']);
Route::get('/api/geocode', [WeatherController::class, 'geocode']);

// User Preferences Routes
Route::middleware('auth')->group(function () {
    Route::get('/api/user/preferences', [UserPreferencesController::class, 'get']);
    Route::post('/api/user/preferences', [UserPreferencesController::class, 'store']);
    
    // Profile Management Routes
    Route::get('/api/user/profile', [UserProfileController::class, 'getProfile']);
    Route::put('/api/user/profile', [UserProfileController::class, 'updateProfile']);
    Route::put('/api/user/password', [UserProfileController::class, 'changePassword']);
});

// Trends Routes
Route::get('/api/trends/current', [TrendsController::class, 'getCurrentTrends']);
Route::get('/api/trends/colors', [TrendsController::class, 'getTrendingColors']);
Route::get('/api/trends/styles', [TrendsController::class, 'getTrendingStyles']);

// Real-Time Trends Routes
Route::get('/api/trends/realtime', [RealTimeTrendsController::class, 'getCurrentTrends']);
Route::get('/api/trends/realtime/colors', [RealTimeTrendsController::class, 'getTrendingColors']);
Route::get('/api/trends/realtime/styles', [RealTimeTrendsController::class, 'getTrendingStyles']);
Route::get('/api/trends/realtime/category', [RealTimeTrendsController::class, 'getTrendingByCategory']);

// Marketplace Routes
Route::get('/api/marketplace', [MarketplaceController::class, 'index']);
Route::get('/api/marketplace/{id}', [MarketplaceController::class, 'show']);
Route::get('/api/marketplace/categories', [MarketplaceController::class, 'getCategories']);
Route::get('/api/marketplace/colors', [MarketplaceController::class, 'getColors']);
Route::get('/api/marketplace/sizes', [MarketplaceController::class, 'getSizes']);
Route::get('/api/marketplace/price-range', [MarketplaceController::class, 'getPriceRange']);
Route::get('/api/marketplace/featured', [MarketplaceController::class, 'getFeaturedItems']);
Route::get('/api/marketplace/debug', [MarketplaceController::class, 'debugItems']);

// Reviews routes
Route::middleware('auth')->group(function () {
    Route::post('/api/reviews', [ReviewController::class, 'store']);
    Route::put('/api/reviews/{id}', [ReviewController::class, 'update']);
    Route::delete('/api/reviews/{id}', [ReviewController::class, 'destroy']);
});

Route::get('/api/reviews/item/{itemId}', [ReviewController::class, 'getItemReviews']);
Route::get('/api/reviews/seller/{sellerId}', [ReviewController::class, 'getSellerReviews']);

// Messages routes
Route::middleware('auth')->group(function () {
    Route::post('/api/messages/send', [MessageController::class, 'send']);
    Route::get('/api/messages/conversations', [MessageController::class, 'getConversations']);
    Route::get('/api/messages/conversation/{otherUserId}', [MessageController::class, 'getConversation']);
    Route::put('/api/messages/{id}/read', [MessageController::class, 'markAsRead']);
    Route::get('/api/messages/unread-count', [MessageController::class, 'getUnreadCount']);
});

// Purchase routes
Route::middleware('auth')->group(function () {
    Route::post('/api/purchases/create', [PurchaseController::class, 'create']);
    Route::get('/api/purchases/my-purchases', [PurchaseController::class, 'getMyPurchases']);
    Route::get('/api/purchases/my-sales', [PurchaseController::class, 'getMySales']);
    Route::put('/api/purchases/{id}/status', [PurchaseController::class, 'updateStatus']);
    Route::get('/api/purchases/{id}', [PurchaseController::class, 'show']);
});

// SPA fallback: serve React app for any non-API route
Route::get('/{any}', function () {
    return view('welcome');
})->where('any', '^(?!api).*$');
