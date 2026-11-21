<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Notifications\AppNotification;
use App\Support\Abilities;
use App\Support\Audit;
use App\Support\TokenCookie;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth;
use Throwable;

/**
 * @group Authentication
 */
class GoogleAuthController extends Controller
{
    /**
     * Continue with Google
     *
     * Tinatanggap ang Google ID token mula sa app (Google Sign-In). Iche-check ito sa Google
     * (pirma, expiry, at na para sa app natin ito), tapos:
     * - may account na sa email na iyon: magla-login;
     * - wala pa: gagawa ng bagong farmer account (201) at magla-login.
     *
     * @unauthenticated
     *
     * @bodyParam id_token string required Google ID token mula sa Google Sign-In. Example: eyJhbGciOiJSUzI1NiIs...
     */
    public function store(Request $request)
    {
        $data = $request->validate(['id_token' => ['required', 'string', 'max:4096']]);

        $clientIds = array_filter(array_map('trim', explode(',', (string) config('services.google.client_ids'))));
        if ($clientIds === []) {
            return $this->error('Google sign-in is not set up on this server.', 503);
        }

        $claims = $this->verify($data['id_token']);
        $issuerOk = in_array($claims['iss'] ?? null, ['accounts.google.com', 'https://accounts.google.com'], true);
        $verified = in_array($claims['email_verified'] ?? null, [true, 'true'], true);

        if (! $claims || ! $issuerOk || ! in_array($claims['aud'] ?? null, $clientIds, true) || ! $verified || empty($claims['email'])) {
            Audit::log('auth.login_failed', null, ['provider' => 'google']);

            return $this->error('Google sign-in failed. Please try again.', 401);
        }

        $email = strtolower($claims['email']);
        $user = User::whereRaw('LOWER(email) = ?', [$email])->first();
        $isNew = false;

        if (! $user) {
            // Bagong account mula sa Google: random na password (puwedeng palitan sa Forgot password)
            $user = User::create([
                'name' => $claims['name'] ?? Str::before($email, '@'),
                'email' => $email,
                'password' => Str::password(32),
            ]);
            $isNew = true;
            $user->notify(new AppNotification('welcome'));
            Audit::log('auth.register', $user, ['provider' => 'google'], $user);
        }

        Audit::log('auth.login', $user, ['provider' => 'google'], $user);

        $abilities = Abilities::forUser($user);
        $token = JWTAuth::claims(['abilities' => $abilities])->fromUser($user);
        $payload = [
            'user' => $user,
            'token' => $token,
            'token_type' => 'bearer',
            'expires_in' => JWTAuth::factory()->getTTL() * 60,
            'abilities' => $abilities,
            'is_new' => $isNew,
        ];

        return $this->ok($payload, $isNew ? 'Registered with Google.' : 'Login successful.', $isNew ? 201 : 200)
            ->withCookie(TokenCookie::make($token, $request));
    }

    /** Ipinapa-check sa Google ang token (pirma at expiry); null kapag hindi valid */
    private function verify(string $idToken): ?array
    {
        try {
            $response = Http::timeout(8)->acceptJson()->get(config('services.google.tokeninfo_url'), ['id_token' => $idToken]);

            return $response->successful() ? $response->json() : null;
        } catch (Throwable) {
            return null;
        }
    }
}
