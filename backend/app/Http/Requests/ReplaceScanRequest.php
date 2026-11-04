<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ReplaceScanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    // Ang PUT ay kailangang kumpleto: present ang lahat ng field (puwedeng null).
    public function rules(): array
    {
        return [
            'plant_part' => ['present', 'nullable', 'in:leaf,stem,fruit,whole'],
            'variety'    => ['present', 'nullable', 'string', 'max:100'],
            'location'   => ['present', 'nullable', 'string', 'max:255'],
        ];
    }
}