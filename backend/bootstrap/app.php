<?php

use App\Http\Middleware\AuditRequests;
use App\Http\Middleware\CheckAbility;
use App\Http\Middleware\Idempotency;
use App\Http\Middleware\JwtFromCookie;
use App\Http\Middleware\SetLocaleFromHeader;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        then: function () {
            // throttle:api_v1 = 60 request/minuto bawat IP (tingnan ang AppServiceProvider)
            Route::middleware(['api', 'throttle:api_v1'])
                ->prefix('api/v1')
                ->group(base_path('routes/api_v1.php'));
        },
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias([
            'ability' => CheckAbility::class,
        ]);

        // Walang token sa /api/*: 401 JSON (hindi redirect sa "login" page na wala naman,
        // na nagiging 500 kapag walang "Accept: application/json" ang request, hal. sa Postman)
        $middleware->redirectGuestsTo(fn (Request $request) => $request->is('api/*') ? null : '/');

        // JWT mula sa HTTP-only cookie kapag walang Authorization header (hal. web browser)
        $middleware->api(prepend: [JwtFromCookie::class]);

        // Wika ng sagot (paliwanag ng peste, IPM) ayon sa Accept-Language ng app
        $middleware->api(append: [SetLocaleFromHeader::class]);

        // Audit trail ng bawat API request (sino, ano, resulta, gaano katagal)
        $middleware->api(append: [AuditRequests::class]);

        // Idempotency-Key para sa POST/PATCH: hindi madodoble kapag inulit ang request
        $middleware->api(append: [Idempotency::class]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Laging JSON (hindi HTML page) para sa mga URL na nagsisimula sa api/
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*'),
        );
    })
    ->booting(function () {
        // Gamitin ang sarili nating handler para sa bawat exception
        app()->singleton(
            \Illuminate\Contracts\Debug\ExceptionHandler::class,
            \App\Exceptions\Handler::class
        );
    })
    ->create();