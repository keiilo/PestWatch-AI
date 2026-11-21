<?php

namespace App\Exceptions;

use App\Traits\ApiResponses;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Exceptions\Handler as ExceptionHandler;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Throwable;

/**
 * Ginagawang iisang JSON error format ang bawat exception sa /api/*.
 */
class Handler extends ExceptionHandler
{
    use ApiResponses;

    // Mga field na hindi kailanman ifa-flash sa session kapag pumalya ang validation
    protected $dontFlash = [
        'current_password',
        'password',
        'password_confirmation',
    ];

    // Aling method ang gagawa ng error list para sa aling exception
    protected array $apiHandlers = [
        ValidationException::class       => 'handleValidation',
        ModelNotFoundException::class    => 'handleModelNotFound',
        NotFoundHttpException::class     => 'handleNotFoundHttp',
        AuthenticationException::class   => 'handleAuthentication',
        AuthorizationException::class    => 'handleAuthorization',
        AccessDeniedHttpException::class => 'handleAuthorization',
    ];

    // 422: isang error object bawat mensahe ng invalid na field
    private function handleValidation(ValidationException $exception): array
    {
        $errors = [];

        foreach ($exception->errors() as $key => $messages) {
            foreach ($messages as $message) {
                $errors[] = [
                    'status'  => 422,
                    'message' => $message,
                    'source'  => $key,
                ];
            }
        }

        return $errors;
    }       
    // 404: walang ganitong model sa database
    private function handleModelNotFound(ModelNotFoundException $exception): array
    {
        return [[
            'status'  => 404,
            'message' => 'The resource cannot be found.',
            'source'  => $exception->getModel(),
        ]];
    }

    // 404: walang ganitong URL (o pumalya ang route model binding)
    private function handleNotFoundHttp(NotFoundHttpException $exception): array
    {
        $source = 'Route';

        if ($exception->getPrevious() instanceof ModelNotFoundException) {
            $source = $exception->getPrevious()->getModel();
        }

        return [[
            'status'  => 404,
            'message' => 'The resource cannot be found.',
            'source'  => $source,
        ]];
    }

    // 401: walang token, invalid, o expired
    private function handleAuthentication(AuthenticationException $exception): array
    {
        return [[
            'status'  => 401,
            'message' => 'Unauthenticated',
            'source'  => '',
        ]];
    }

    // 403: naka-login pero hindi pinapayagan (policy o token ability)
    private function handleAuthorization(Throwable $exception): array
    {
        return [[
            'status'  => 403,
            'message' => $exception->getMessage() ?: 'This action is unauthorized.',
            'source'  => '',
        ]];
    }

    /**
     * Tinatawag ng Laravel para sa bawat exception.
     */
    public function render($request, Throwable $exception)
    {
        // Web pages (hindi /api/*): gamitin ang default ng Laravel
        if (! $request->is('api/*')) {
            return parent::render($request, $exception);
        }

        // May handa nang response (hal. 429 ng rate limiter): ibalik ito nang buo, kasama ang headers
        if ($exception instanceof HttpResponseException) {
            return $exception->getResponse();
        }

        // Kilalang exception: gamitin ang katugmang method
        foreach ($this->apiHandlers as $class => $method) {
            if ($exception instanceof $class) {
                return $this->error($this->$method($exception));
            }
        }

        // Iba pa: status ng exception (hal. 405, 429), o 500
        $isHttp = $exception instanceof HttpExceptionInterface;
        $status = $isHttp ? $exception->getStatusCode() : 500;
        $debug = config('app.debug');

        // Ang HTTP exceptions ay para sa client ang message; ang iba ay itatago kapag hindi debug
        $message = $isHttp || $debug ? $exception->getMessage() : 'Server error';

        return $this->error([[
            'type'    => class_basename($exception),
            'status'  => $status,
            'message' => $message !== '' ? $message : 'Server error',
            // File at line lang kapag APP_DEBUG=true
            'source'  => $debug ? 'Line ' . $exception->getLine() . ': ' . $exception->getFile() : '',
        ]]);
    }
}
