<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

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

        return $this->ok([
            'user'  => $user,
            'token' => $user->createToken('mobile')->plainTextToken,
        ], 'Registered successfully.', 201);
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $data['email'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Mali ang email o password.'],
            ]);
        }

        return $this->ok([
            'user'  => $user,
            'token' => $user->createToken('mobile')->plainTextToken,
        ], 'Login successful.');
    }

    public function me(Request $request)
    {
        return $this->ok($request->user(), 'Current user.');
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return $this->ok([], 'Logged out.');
    }
}