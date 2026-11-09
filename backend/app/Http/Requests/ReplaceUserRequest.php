<?php

namespace App\Http\Requests;

use Illuminate\Validation\Rule;

/**
 * PUT /users/{user}: kumpleto dapat ang lahat ng field.
 */
class ReplaceUserRequest extends BaseUserRequest
{
    public function rules(): array
    {
        return [
            'name'       => ['required', 'string', 'max:255'],
            'email'      => [
                'required',
                'email',
                // Unique ang email, maliban sa user na pinapalitan
                Rule::unique('users', 'email')->ignore($this->route('user')),
            ],
            'password'   => ['required', 'string', 'min:8'],
            'is_manager' => ['required', 'boolean'],
            'barangay'   => ['present', 'nullable', 'string', 'max:255'],
            'phone'      => ['present', 'nullable', 'string', 'max:20'],
        ];
    }
}
