<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Notifications\AppNotification;
use App\Support\Abilities;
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

        return $this->ok($this->tokenPayload($user, Abilities::forUser($user)), 'Registered successfully.', 201);
    }

    /**
     * Log in
     *
     * Nagbabalik ng JWT. Ipadala ito bilang Bearer token sa ibang request.
     * Ang managers ay may dagdag na users:* abilities. Ang read_only=true ay pagbasa lang.
     *
     * @unauthenticated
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
            return $this->error('Mali ang email o password.', 401);
        }

        $abilities = Abilities::forUser($user, (bool) ($credentials['read_only'] ?? false));

        return $this->ok($this->tokenPayload($user, $abilities), 'Login successful.');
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
    public function refresh()
    {
        $token = auth('api')->refresh();

        return $this->ok([
            'user'       => auth('api')->user(),
            'token'      => $token,
            'token_type' => 'bearer',
            'expires_in' => auth('api')->factory()->getTTL() * 60,
        ], 'Token refreshed.');
    }

    /**
     * Log out
     *
     * Bina-blacklist ang kasalukuyang token.
     */
    public function logout()
    {
        auth('api')->logout();

        return $this->ok([], 'Logged out.');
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