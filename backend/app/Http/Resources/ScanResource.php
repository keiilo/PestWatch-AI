<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ScanResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'                    => $this->id,
            'image_url'             => asset('storage/' . $this->image_path),
            // Larawang may marka ng pinsala (null kapag hindi nasukat)
            'marked_image_url'      => $this->marked_image_path ? asset('storage/' . $this->marked_image_path) : null,
            'plant_part'            => $this->when($this->plant_part !== null, $this->plant_part),
            'variety'               => $this->when($this->variety !== null, $this->variety),
            'severity'              => $this->severity,
            'damage_percent'        => $this->damage_percent,
            'scanned_at'            => $this->scanned_at,
            'recommendations_saved' => $this->recommendations_saved_at !== null,
            'archived'              => $this->archived_at !== null,
            'detections'            => DetectionResource::collection($this->whenLoaded('detections')),
            'recommendations'       => RecommendationResource::collection($this->whenLoaded('advice')),
        ];
    }
}