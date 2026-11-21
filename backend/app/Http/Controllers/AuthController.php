<?php

namespace App\Http\Controllers;

use App\Support\Audit;
use App\Models\User;
use App\Notifications\AppNotification;
use App\Support\Abilities;
use App\Support\TokenCookie;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth;

/**
 * @group Authentication
 *
 * Register, login, refresh ng token at logout. Ang token ay JWT na may abilities.
 */
class AuthController extends Controller
{
    /**
     * Register
     *
     * Gumagawa ng farmer account at agad na naglo-login.
     *
     * @unauthenticated
     *
     * @bodyParam name string required Buong pangalan. Example: Juan Dela Cruz
     * @bodyParam email string required Email (dapat bago). Example: farmera@test.com
     * @bodyParam password string required Hindi bababa sa 8, may malaki at maliit na letra, numero at simbolo. Example: Farmer@1234
     * @bodyParam password_confirmation string required Parehong password. Example: Farmer@1234
     * @bodyParam barangay string Address. Example: Bongabong, Oriental Mindoro
     * @bodyParam phone string Numero ng telepono. Example: 09171234567
     */
    public function register(Request $request)
    {
        $data = $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:users,email',
            'password' => ['required', 'string', 'confirmed', Password::min(8)->mixedCase()->numbers()->symbols()],
            'barangay' => 'nullable|string|max:255',
            'phone'    => 'nullable|string|max:20',
        ]);

        $user = User::create([
            'name'     => $data['name'],
            'email'    => $data['email'],
            'password' => $data['password'],
            'barangay' => $data['barangay'] ?? null,
            'phone'    => $data['phone'] ?? null,
        ]);

        $user->notify(new AppNotification('welcome'));
        Audit::log('auth.register', $user, [], $user);

        $payload = $this->tokenPayload($user, Abilities::forUser($user));

        return $this->ok($payload, 'Registered successfully.', 201)
            ->withCookie(TokenCookie::make($payload['token'], $request));
    }

    /**
     * Log in
     *
     * Nagbabalik ng JWT. Ipadala ito bilang Bearer token sa ibang request.
     * Ang managers ay may dagdag na users:* abilities. Ang read_only=true ay pagbasa lang.
     *
     * @unauthenticated
     *
     * @bodyParam email string required Email ng account. Example: farmera@test.com
     * @bodyParam password string required Password. Example: Farmer@1234
     * @bodyParam read_only boolean true para sa token na pagbasa lang (walang create/update/delete). Example: false
     */
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email'     => 'required|email',
            'password'  => 'required|string',
            'read_only' => 'sometimes|boolean',
        ]);

        $user = User::where('email', $credentials['email'])->first();

        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            // Para makita ang sunod-sunod na maling login (posibleng brute force)
            Audit::log('auth.login_failed', $user, ['email' => $credentials['email']]);

            return $this->error('Mali ang email o password.', 401);
        }

        Audit::log('auth.login', $user, ['read_only' => (bool) ($credentials['read_only'] ?? false)], $user);

        $abilities = Abilities::forUser($user, (bool) ($credentials['read_only'] ?? false));

        $payload = $this->tokenPayload($user, $abilities);

        // Ang token ay nasa JSON (para sa mobile app) at nasa HTTP-only cookie (para sa browser)
        return $this->ok($payload, 'Login successful.')
            ->withCookie(TokenCookie::make($payload['token'], $request));
    }

    /**
     * Current user
     *
     * Ang user na may-ari ng token (kailangan ang profile:read).
     */
    public function me()
    {
        return $this->ok(auth('api')->user(), 'Current user.');
    }

    /**
     * Refresh token
     *
     * Bina-blacklist ang kasalukuyang token at nagbibigay ng bago.
     */
    public function refresh(Request $request)
    {
        $token = auth('api')->refresh();

        return $this->ok([
            'user'       => auth('api')->user(),
            'token'      => $token,
            'token_type' => 'bearer',
            'expires_in' => auth('api')->factory()->getTTL() * 60,
        ], 'Token refreshed.')->withCookie(TokenCookie::make($token, $request));
    }

    /**
     * Log out
     *
     * Bina-blacklist ang kasalukuyang token.
     */
    public function logout(Request $request)
    {
        Audit::log('auth.logout');
        auth('api')->logout();

        return $this->ok([], 'Logged out.')->withCookie(TokenCookie::forget($request));
    }

    private function tokenPayload(User $user, array $abilities): array
    {
        $token = JWTAuth::claims(['abilities' => $abilities])->fromUser($user);

        return [
            'user'       => $user,
            'token'      => $token,
            'token_type' => 'bearer',
            'expires_in' => JWTAuth::factory()->getTTL() * 60,
            'abilities'  => $abilities,
        ];
    }
}