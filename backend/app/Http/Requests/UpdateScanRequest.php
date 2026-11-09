<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateScanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    // Ang PATCH ay bahagya lang: ang ipinadala lang na field ang susuriin at babaguhin.
    public function rules(): array
    {
        return [
            'plant_part' => ['sometimes', 'nullable', 'in:leaf,stem,fruit,whole'],
            'variety'    => ['sometimes', 'nullable', 'string', 'max:100'],
            'location'   => ['sometimes', 'nullable', 'string', 'max:255'],
        ];
    }

    /**
     * Mga description at example na ipinapakita ng Scribe sa docs.
     */
    public function bodyParameters(): array
    {
        return [
            'plant_part' => ['description' => 'Bahagi ng halaman: leaf, stem, fruit o whole.', 'example' => 'leaf'],
            'variety'    => ['description' => 'Variety ng halaman.', 'example' => 'mistisa'],
            'location'   => ['description' => 'Lugar kung saan kinuha ang larawan.', 'example' => 'Poblacion, Naujan'],
        ];
    }
}
