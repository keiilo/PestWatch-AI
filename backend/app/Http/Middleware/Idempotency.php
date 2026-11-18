<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Symfony\Component\HttpKernel\Exception\UnprocessableEntityHttpException;

/**
 * Idempotency para sa POST at PATCH (hindi likas na idempotent).
 *
 * Kapag may header na "Idempotency-Key", isang beses lang talagang gagawin ang request:
 * ang pag-ulit gamit ang parehong key (hal. nag-retry ang phone dahil mabagal ang net)
 * ay ibabalik ang naunang sagot at HINDI na gagawa ng panibagong scan.
 *
 *   - Parehong key + parehong laman  -> naunang sagot (header Idempotent-Replayed: true)
 *   - Parehong key + ibang laman     -> 422
 *   - Parehong key habang tumatakbo pa ang una -> 409
 *   - Walang header                  -> normal na request
 *
 * Bawat user ang saklaw ng key, at tinatandaan ito ng 24 oras.
 */
class Idempotency
{
    public const HEADER = 'Idempotency-Key';

    private const TTL = 86400;

    public function handle(Request $request, Closure $next): Response
    {
        $key = $request->header(self::HEADER);
        if ($key === null || ! in_array($request->method(), ['POST', 'PATCH'], true)) {
            return $next($request);
        }

        if (! preg_match('/^[A-Za-z0-9_.:-]{8,100}$/', $key)) {
            throw new BadRequestHttpException('Idempotency-Key must be 8-100 letters, numbers, - _ . or :');
        }

        $owner = auth('api')->id() ?? $request->ip();
        $cacheKey = 'idempotency:' . sha1("{$owner}|{$request->method()}|{$request->path()}|{$key}");
        $fingerprint = $this->fingerprint($request);

        if ($saved = Cache::get($cacheKey)) {
            return $this->replay($saved, $fingerprint, $key);
        }

        $lock = Cache::lock($cacheKey . ':lock', 120);
        if (! $lock->get()) {
            throw new ConflictHttpException('A request with this Idempotency-Key is still being processed.');
        }

        try {
            // Baka natapos ang kasabay na request habang naghihintay
            if ($saved = Cache::get($cacheKey)) {
                return $this->replay($saved, $fingerprint, $key);
            }

            $response = $next($request);

            // Huwag tandaan ang server error at rate limit: puwedeng subukan ulit
            $status = $response->getStatusCode();
            if ($status < 500 && $status !== 429) {
                Cache::put($cacheKey, [
                    'fingerprint' => $fingerprint,
                    'status' => $status,
                    'content' => $response->getContent(),
                    'content_type' => $response->headers->get('Content-Type'),
                ], self::TTL);
            }
        } finally {
            $lock->release();
        }

        $response->headers->set(self::HEADER, $key);

        return $response;
    }

    private function replay(array $saved, string $fingerprint, string $key): Response
    {
        if (! hash_equals($saved['fingerprint'], $fingerprint)) {
            throw new UnprocessableEntityHttpException('This Idempotency-Key was already used with a different request.');
        }

        return response($saved['content'], $saved['status'], array_filter([
            'Content-Type' => $saved['content_type'],
            self::HEADER => $key,
            'Idempotent-Replayed' => 'true',
        ]));
    }

    // Laman ng request: mga field at ang mismong laman ng bawat file
    private function fingerprint(Request $request): string
    {
        $files = [];
        foreach ($request->allFiles() as $name => $file) {
            foreach (is_array($file) ? $file : [$file] as $i => $f) {
                $files["{$name}.{$i}"] = sha1_file($f->getRealPath());
            }
        }

        return sha1(json_encode([$request->except(array_keys($request->allFiles())), $files]));
    }
}
