<?php

use App\Http\Controllers\AuditLogController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\GoogleAuthController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\PasswordResetController;
use App\Http\Controllers\PestController;
use App\Http\Controllers\PestRecommendationController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\PushTokenController;
use App\Http\Controllers\ScanController;
use App\Http\Controllers\ScanDetectionController;
use App\Http\Controllers\ScanFeedbackController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\UserScanController;
use Illuminate\Support\Facades\Route;

// Login at register: 5 bawat minuto bawat IP + email (laban sa brute force)
Route::middleware('throttle:auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/auth/google', [GoogleAuthController::class, 'store']);
});

// Forgot password (may limit: 10 request bawat minuto para sa dalawang route)
Route::middleware('throttle:10,1')->group(function () {
    Route::post('/forgot-password', [PasswordResetController::class, 'sendCode']);
    Route::post('/reset-password', [PasswordResetController::class, 'reset']);
});

Route::get('/pests', [PestController::class, 'index']);
Route::get('/pests/{pest}', [PestController::class, 'show']);
Route::get('/pests/{pest}/recommendations', [PestRecommendationController::class, 'index']);

Route::middleware('auth:api')->group(function () {
    Route::post('/refresh', [AuthController::class, 'refresh']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Notifications (sariling notifications lang)
    Route::middleware('ability:profile:read')->group(function () {
        Route::get('/notifications', [NotificationController::class, 'index']);
        Route::patch('/notifications/{id}/read', [NotificationController::class, 'read']);
        Route::post('/notifications/read-all', [NotificationController::class, 'readAll']);
        Route::delete('/notifications/{id}', [NotificationController::class, 'destroy']);
        Route::delete('/notifications', [NotificationController::class, 'destroyAll']);
    });

    // Push notifications: i-register o tanggalin ang phone
    Route::middleware('ability:profile:update')->group(function () {
        Route::post('/push-tokens', [PushTokenController::class, 'store']);
        Route::delete('/push-tokens', [PushTokenController::class, 'destroy']);
    });

    // Profile
    Route::get('/me', [AuthController::class, 'me'])
        ->middleware('ability:profile:read');
    Route::match(['post', 'patch'], '/me', [ProfileController::class, 'update'])
        ->middleware('ability:profile:update');

    // Pagbasa ng scans
    Route::middleware('ability:scans:read')->group(function () {
        Route::get('/scans', [ScanController::class, 'index']);
        Route::get('/scans/{scan}', [ScanController::class, 'show']);
        Route::get('/scans/{scan}/detections', [ScanDetectionController::class, 'index']);
        Route::get('/scans/{scan}/feedback', [ScanFeedbackController::class, 'index'])
            ->middleware('can:view,scan');

        // Mga scan ng isang user (nested resource)
        Route::get('/users/{user}/scans', [UserScanController::class, 'index']);
        Route::get('/users/{user}/scans/{scan}', [UserScanController::class, 'show'])
            ->scopeBindings();
    });

    // Paggawa ng scan
    Route::post('/scans', [ScanController::class, 'store'])
        ->middleware('ability:scans:create');

    // Pag-edit ng scan
    Route::middleware('ability:scans:update')->group(function () {
        Route::put('/scans/{scan}', [ScanController::class, 'replace']);
        Route::patch('/scans/{scan}', [ScanController::class, 'update']);
        Route::patch('/scans/{scan}/severity', [ScanController::class, 'updateSeverity']);
        Route::post('/scans/{scan}/save-recommendations', [ScanController::class, 'saveRecommendations']);
        Route::patch('/scans/{scan}/archive', [ScanController::class, 'archive']);
        Route::patch('/scans/{scan}/unarchive', [ScanController::class, 'unarchive']);
    });

    // Pagbura ng scan
    Route::middleware('ability:scans:delete')->group(function () {
        Route::delete('/scans/{scan}', [ScanController::class, 'destroy']);
        Route::delete('/users/{user}/scans/{scan}', [UserScanController::class, 'destroy'])
            ->scopeBindings();
    });

    // Pag-manage ng mga user (managers lang)
    Route::get('/users', [UserController::class, 'index'])
        ->middleware('ability:users:read');
    Route::get('/users/{user}', [UserController::class, 'show'])
        ->middleware('ability:users:read');
    Route::post('/users', [UserController::class, 'store'])
        ->middleware('ability:users:create');
    Route::put('/users/{user}', [UserController::class, 'replace'])
        ->middleware('ability:users:replace');
    Route::patch('/users/{user}', [UserController::class, 'update'])
        ->middleware('ability:users:update');
    Route::delete('/users/{user}', [UserController::class, 'destroy'])
        ->middleware('ability:users:delete');

    // Audit trail (managers lang)
    Route::get('/audit-logs', [AuditLogController::class, 'index'])
        ->middleware('ability:users:read');

    // Feedback (sariling scan lang)
    Route::post('/scans/{scan}/feedback', [ScanFeedbackController::class, 'store'])
        ->middleware(['ability:feedback:create', 'can:view,scan']);
});

