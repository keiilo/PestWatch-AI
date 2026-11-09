<?php

namespace App\Http\Requests;

/**
 * POST /users: kailangan ang lahat ng required na field, at bago ang email.
 */
class StoreUserRequest extends BaseUserRequest
{
    public function rules(): array
    {
        return [
            'name'       => ['required', 'string', 'max:255'],
            'email'      => ['required', 'email', 'unique:users,email'],
            'password'   => ['required', 'string', 'min:8'],
            'is_manager' => ['required', 'boolean'],
            'barangay'   => ['nullable', 'string', 'max:255'],
            'phone'      => ['nullable', 'string', 'max:20'],
        ];
    }
}
