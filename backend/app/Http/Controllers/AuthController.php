<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Support\Abilities;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $data = $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:users,email',
            'password' => 'required|string|min:6|confirmed',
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

        return $this->ok($this->tokenPayload($user, Abilities::full()), 'Registered successfully.', 201);
    }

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

        $abilities = match (true) {
            (bool) ($credentials['read_only'] ?? false) => Abilities::readOnly(),
            $user->is_manager => Abilities::manager(),
            default => Abilities::full(),
        };

        return $this->ok($this->tokenPayload($user, $abilities), 'Login successful.');
    }

    public function me()
    {
        return $this->ok(auth('api')->user(), 'Current user.');
    }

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