<?php

namespace App\Http\Middleware;

use App\Support\TokenCookie;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Kapag walang "Authorization: Bearer ..." header pero may HTTP-only cookie na may JWT
 * (hal. web browser), gamitin ang token mula sa cookie. Ang mobile app ay patuloy na
 * gumagamit ng header, kaya hindi ito apektado.
 */
class JwtFromCookie
{
    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->cookie(TokenCookie::NAME);

        if (! $request->bearerToken() && is_string($token) && $token !== '') {
            $request->headers->set('Authorization', 'Bearer ' . $token);
        }

        return $next($request);
    }
}
