<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreScanFeedbackRequest extends FormRequest
{
    // Sariling scan lang ang pwedeng bigyan ng feedback.
    public function authorize(): bool
    {
        return $this->route('scan')->user_id === $this->user()->id;
    }

    public function rules(): array
    {
        return [
            'type'              => 'required|in:wrong_pest,wrong_severity,other',
            'suggested_pest_id' => 'nullable|integer|exists:pests,id',
            'comment'           => 'nullable|string|max:1000',
        ];
    }
}