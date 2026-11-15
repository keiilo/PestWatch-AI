<?php

namespace App\Http\Middleware;

use App\Support\Audit;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Audit trail ng BAWAT request sa API: sino, anong endpoint, resulta (status) at gaano katagal.
 * (Ang mismong pagbabago ng data ay nire-record ng Auditable trait ng mga model.)
 */
class AuditRequests
{
    /**
     * Mga request na awtomatikong inuulit ng app (hal. pagtingin ng bagong notification
     * kada 15 segundo): hindi nire-record para hindi mapuno ang audit trail.
     */
    private const SKIP = [
        'GET api/v1/notifications',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        $start = microtime(true);

        $response = $next($request);

        $key = $request->method() . ' ' . $request->path();
        if ($request->isMethod('OPTIONS') || in_array($key, self::SKIP, true)) {
            return $response;
        }

        Audit::log('http.request', null, [
            'method' => $request->method(),
            'path' => '/' . $request->path(),
            // Pattern ng route (hal. /api/v1/scans/{scan}) para madaling i-group
            'route' => $request->route()?->uri() ? '/' . $request->route()->uri() : null,
            'status' => $response->getStatusCode(),
            'duration_ms' => (int) round((microtime(true) - $start) * 1000),
        ]);

        return $response;
    }
}
