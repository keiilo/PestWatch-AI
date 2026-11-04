<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

class CheckAbility
{
    public function handle(Request $request, Closure $next, string ...$abilities): Response
    {
        $user = $request->user();

        foreach ($abilities as $ability) {
            if (! $user || ! $user->tokenCan($ability)) {
                throw new AccessDeniedHttpException('Your token is not allowed to do this action.');
            }
        }

        return $next($request);
    }
}