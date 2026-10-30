<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\PestController;
use App\Http\Controllers\ScanController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::get('/pests', [PestController::class, 'index']);
Route::get('/pests/{pest}', [PestController::class, 'show']);

Route::middleware('auth:api')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/refresh', [AuthController::class, 'refresh']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::post('/scans', [ScanController::class, 'store']);
    Route::get('/scans', [ScanController::class, 'index']);
    Route::get('/scans/{scan}', [ScanController::class, 'show']);
    Route::get('/scans/{scan}/detections', [ScanController::class, 'detections']);
    Route::post('/scans/{scan}/save-recommendations', [ScanController::class, 'saveRecommendations']);
});