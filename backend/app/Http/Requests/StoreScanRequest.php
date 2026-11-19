<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreScanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'image'      => 'required|image|mimes:jpg,jpeg,png|max:5120',
            'plant_part' => 'nullable|in:leaf,stem,fruit,whole',
            'variety'    => 'nullable|string|max:100',
            'location'   => 'nullable|string|max:255',
        ];
    }

    /**
     * Mga description at example na ipinapakita ng Scribe sa docs.
     */
    public function bodyParameters(): array
    {
        return [
            'image'      => ['description' => 'Larawan ng halaman (jpg o png, hanggang 5 MB).'],
            'plant_part' => ['description' => 'Bahagi ng halaman: leaf, stem, fruit o whole.', 'example' => 'leaf'],
            'variety'    => ['description' => 'Variety ng halaman.', 'example' => 'mistisa'],
            'location'   => ['description' => 'Lugar kung saan kinuha ang larawan.', 'example' => 'Poblacion, Naujan'],
        ];
    }
}

