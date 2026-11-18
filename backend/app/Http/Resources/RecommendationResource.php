<?php

namespace App\Http\Resources;

use App\Support\PestText;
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
            // Sa wika ng app (Accept-Language); Filipino kapag walang salin
            'cultural_control'   => PestText::recommendation($this->resource, 'cultural_control'),
            'physical_control'   => PestText::recommendation($this->resource, 'physical_control'),
            'biological_control' => PestText::recommendation($this->resource, 'biological_control'),
            'chemical_option'    => PestText::recommendation($this->resource, 'chemical_option'),
            'safety_notes'       => PestText::recommendation($this->resource, 'safety_notes'),
        ];
    }
}   