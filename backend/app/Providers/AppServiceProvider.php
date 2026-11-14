<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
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
        // Rate limiting: proteksyon laban sa sobrang dami ng request at pang-aabuso.
        // Kapag lumampas: 429 Too Many Requests, may Retry-After header (ilang segundo maghihintay).

        // Buong /api/v1: 60 request bawat minuto bawat IP address
        RateLimiter::for('api_v1', function (Request $request) {
            return Limit::perMinute(60)->by($request->ip())->response($this->tooMany(...));
        });

        // Login at register: 5 bawat minuto bawat IP + email, laban sa paghula ng password (brute force)
        RateLimiter::for('auth', function (Request $request) {
            $email = strtolower((string) $request->input('email'));

            return Limit::perMinute(5)->by($request->ip() . '|' . $email)->response($this->tooMany(...));
        });
    }

    /** Parehong format ng ibang error ng API (ApiResponses::error) */
    private function tooMany(Request $request, array $headers)
    {
        $seconds = (int) ($headers['Retry-After'] ?? 60);
        $message = "Too many requests. Please wait {$seconds} seconds and try again.";

        return response()->json([
            'message' => $message,
            'status' => 429,
            'errors' => [['status' => 429, 'message' => $message, 'source' => 'rate_limit']],
        ], 429, $headers);
    }
}
