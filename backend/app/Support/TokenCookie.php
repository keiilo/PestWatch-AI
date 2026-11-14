<?php

namespace App\Support;

use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Cookie;

/**
 * HTTP-only cookie na may JWT.
 *
 * - HttpOnly: hindi mababasa ng JavaScript (proteksyon laban sa XSS na nagnanakaw ng token)
 * - Secure: HTTPS lang kapag naka-HTTPS ang server (sa deployment)
 * - SameSite=Strict: hindi ipinapadala mula sa ibang website (proteksyon laban sa CSRF)
 */
final class TokenCookie
{
    public const NAME = 'pestwatch_token';

    public static function make(string $token, Request $request): Cookie
    {
        // Kasing-tagal ng JWT (JWT_TTL, minuto)
        $minutes = (int) config('jwt.ttl', 60);

        return cookie(self::NAME, $token, $minutes, '/', null, $request->isSecure(), true, false, 'strict');
    }

    public static function forget(Request $request): Cookie
    {
        return cookie(self::NAME, '', -1, '/', null, $request->isSecure(), true, false, 'strict');
    }
}
