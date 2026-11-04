<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\PestController;
use App\Http\Controllers\PestRecommendationController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ScanController;
use App\Http\Controllers\ScanDetectionController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::get('/pests', [PestController::class, 'index']);
Route::get('/pests/{pest}', [PestController::class, 'show']);
Route::get('/pests/{pest}/recommendations', [PestRecommendationController::class, 'index']);

Route::middleware('auth:api')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::match(['post', 'patch'], '/me', [ProfileController::class, 'update']);
    Route::post('/refresh', [AuthController::class, 'refresh']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::post('/scans', [ScanController::class, 'store']);
    Route::get('/scans', [ScanController::class, 'index']);
    Route::get('/scans/{scan}', [ScanController::class, 'show']);
    Route::get('/scans/{scan}/detections', [ScanDetectionController::class, 'index']);
    Route::patch('/scans/{scan}/severity', [ScanController::class, 'updateSeverity']);
    Route::post('/scans/{scan}/save-recommendations', [ScanController::class, 'saveRecommendations']);
});