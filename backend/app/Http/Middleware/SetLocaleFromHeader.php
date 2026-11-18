<?php

namespace App\Http\Middleware;

use App\Support\PestText;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Wika ng sagot ng API ayon sa header na "Accept-Language" na ipinapadala ng app
 * (hal. "ceb" = Bisaya). Ginagamit ito sa paliwanag ng peste at sa IPM recommendations.
 * Kapag wala o hindi kilala ang wika: Filipino (ang orihinal na laman ng database).
 */
class SetLocaleFromHeader
{
    public function handle(Request $request, Closure $next): Response
    {
        $locale = PestText::BASE;
        foreach (explode(',', (string) $request->header('Accept-Language')) as $part) {
            // "fil-PH;q=0.9" -> "fil"
            $code = strtolower(trim(explode('-', explode(';', $part)[0])[0]));
            if ($code === 'tl') {
                $code = 'fil';
            }
            if (in_array($code, PestText::LOCALES, true)) {
                $locale = $code;
                break;
            }
        }

        app()->setLocale($locale);

        return $next($request);
    }
}
