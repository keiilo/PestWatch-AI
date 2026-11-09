<?php

namespace App\Traits;

use Illuminate\Http\JsonResponse;

trait ApiResponses
{
    protected function ok($data = [], string $message = 'OK', int $status = 200): JsonResponse
    {
        return response()->json([
            'message' => $message,
            'status'  => $status,
            'data'    => $data,
        ], $status);
    }

    /**
     * Error response sa iisang format:
     * { "errors": [ { "status": 422, "message": "...", "source": "email" } ] }
     *
     * Puwedeng ipasa ang:
     *  - isang message (string) + status, hal. error('Mali ang password.', 401)
     *  - listahan ng error objects (array): [['status' => 422, 'message' => '...', 'source' => '...'], ...]
     * Ang totoong HTTP status ay laging tugma sa status ng error.
     */
    protected function error(string|array $errors = [], ?int $statusCode = null, string $source = ''): JsonResponse
    {
        // Isang message: gawing listahan na may isang error
        if (is_string($errors)) {
            $errors = [[
                'status'  => $statusCode ?? 400,
                'message' => $errors,
                'source'  => $source,
            ]];
        }

        // Status ng unang error, maliban kung may ibinigay
        $status = $statusCode ?? ($errors[0]['status'] ?? 500);

        // Bantay laban sa maling HTTP status code
        if ($status < 100 || $status > 599) {
            $status = 500;
        }

        return response()->json([
            // Ang unang message, para sa mga client na isang linya lang ang ipinapakita
            'message' => $errors[0]['message'] ?? 'Error',
            'status'  => $status,
            'errors'  => $errors,
        ], $status);
    }

    /**
     * 403 Forbidden: naka-login pero hindi pinapayagan.
     */
    protected function notAuthorized(string $message = 'This action is unauthorized.'): JsonResponse
    {
        return $this->error($message, 403);
    }
}
