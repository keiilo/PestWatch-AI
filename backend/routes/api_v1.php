<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\PestController;
use App\Http\Controllers\PestRecommendationController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ScanController;
use App\Http\Controllers\ScanDetectionController;
use App\Http\Controllers\ScanFeedbackController;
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
    Route::put('/scans/{scan}', [ScanController::class, 'replace']);
    Route::patch('/scans/{scan}', [ScanController::class, 'update']);
    Route::delete('/scans/{scan}', [ScanController::class, 'destroy']);
    Route::get('/scans/{scan}/detections', [ScanDetectionController::class, 'index']);
    Route::post('/scans/{scan}/save-recommendations', [ScanController::class, 'saveRecommendations']);

    Route::get('/scans/{scan}/feedback', [ScanFeedbackController::class, 'index']);
    Route::post('/scans/{scan}/feedback', [ScanFeedbackController::class, 'store']);
});