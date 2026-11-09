<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreScanFeedbackRequest extends FormRequest
{
    // Sariling scan lang ang pwedeng bigyan ng feedback.
    // Null-safe: kapag walang naka-login o walang scan (hal. habang gumagawa ng docs ang Scribe), bawal.
    public function authorize(): bool
    {
        $user = $this->user();
        $scan = $this->route('scan');

        return $user !== null && $scan !== null && $scan->user_id === $user->id;
    }

    public function rules(): array
    {
        return [
            'type'              => 'required|in:wrong_pest,wrong_severity,other',
            'suggested_pest_id' => 'nullable|integer|exists:pests,id',
            'comment'           => 'nullable|string|max:1000',
        ];
    }

    /**
     * Mga description at example na ipinapakita ng Scribe sa docs.
     */
    public function bodyParameters(): array
    {
        return [
            'type'              => ['description' => 'Uri ng feedback: wrong_pest, wrong_severity o other.', 'example' => 'wrong_pest'],
            'suggested_pest_id' => ['description' => 'Id ng tamang peste, kung alam.', 'example' => 2],
            'comment'           => ['description' => 'Dagdag na paliwanag.', 'example' => 'Mukhang leaf spot ito, hindi aphids.'],
        ];
    }
}
