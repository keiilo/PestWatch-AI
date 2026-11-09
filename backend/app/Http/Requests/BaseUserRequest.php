<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Ginagamit ng lahat ng user request (store, replace, update).
 */
class BaseUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Mga column ng users table na galing sa request.
     * Ang mga field lang na talagang ipinadala ang isasama.
     */
    public function mappedAttributes(): array
    {
        $attributes = [];

        foreach (['name', 'email', 'password', 'barangay', 'phone', 'is_manager'] as $field) {
            if (! $this->has($field)) {
                continue;
            }

            $value = $this->input($field);

            // Huwag mag-save ng plain na password: i-hash muna.
            // Ang 'hashed' cast ng model ay hindi na ito iha-hash ulit.
            if ($field === 'password') {
                $value = bcrypt($value);
            }

            // "true", "1", 1 -> true
            if ($field === 'is_manager') {
                $value = $this->boolean('is_manager');
            }

            $attributes[$field] = $value;
        }

        return $attributes;
    }

    /**
     * Mga description at example na ipinapakita ng Scribe sa docs
     * (ginagamit ng Store, Replace at Update user requests).
     */
    public function bodyParameters(): array
    {
        return [
            'name'       => ['description' => 'Buong pangalan.', 'example' => 'Juan Dela Cruz'],
            'email'      => ['description' => 'Email (dapat unique).', 'example' => 'juan@example.com'],
            'password'   => ['description' => 'Password, hindi bababa sa 8 character. Iha-hash bago i-save.', 'example' => 'password123'],
            'is_manager' => ['description' => 'true kung manager.', 'example' => false],
            'barangay'   => ['description' => 'Barangay ng user.', 'example' => 'Poblacion'],
            'phone'      => ['description' => 'Numero ng telepono.', 'example' => '09171234567'],
        ];
    }
}
