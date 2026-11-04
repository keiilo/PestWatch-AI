<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RecommendationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'                 => $this->id,
            'pest_id'            => $this->pest_id,
            'severity'           => $this->severity,
            'cultural_control'   => $this->cultural_control,
            'physical_control'   => $this->physical_control,
            'biological_control' => $this->biological_control,
            'chemical_option'    => $this->chemical_option,
            'safety_notes'       => $this->safety_notes,
        ];
    }
}   