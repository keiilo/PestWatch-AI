<?php

namespace App\Http\Requests;

use Illuminate\Validation\Rule;

/**
 * PATCH /users/{user}: ang ipinadala lang na field ang susuriin at babaguhin.
 */
class UpdateUserRequest extends BaseUserRequest
{
    public function rules(): array
    {
        return [
            'name'       => ['sometimes', 'string', 'max:255'],
            'email'      => [
                'sometimes',
                'email',
                Rule::unique('users', 'email')->ignore($this->route('user')),
            ],
            'password'   => ['sometimes', 'string', 'min:8'],
            'is_manager' => ['sometimes', 'boolean'],
            'barangay'   => ['sometimes', 'nullable', 'string', 'max:255'],
            'phone'      => ['sometimes', 'nullable', 'string', 'max:20'],
        ];
    }
}
