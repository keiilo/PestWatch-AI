<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;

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

        $token = auth('api')->login($user);

        return $this->ok($this->tokenPayload($user, $token), 'Registered successfully.', 201);
    }

    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        if (! $token = auth('api')->attempt($credentials)) {
            return $this->error('Mali ang email o password.', 401);
        }

        return $this->ok($this->tokenPayload(auth('api')->user(), $token), 'Login successful.');
    }

    public function me()
    {
        return $this->ok(auth('api')->user(), 'Current user.');
    }

    public function refresh()
    {
        $token = auth('api')->refresh();

        return $this->ok($this->tokenPayload(auth('api')->user(), $token), 'Token refreshed.');
    }

    public function logout()
    {
        auth('api')->logout();

        return $this->ok([], 'Logged out.');
    }

    private function tokenPayload(User $user, string $token): array
    {
        return [
            'user'       => $user,
            'token'      => $token,
            'token_type' => 'bearer',
            'expires_in' => auth('api')->factory()->getTTL() * 60,
        ];
    }
}