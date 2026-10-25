<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PestResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'              => $this->id,
            'name'            => $this->name,
            'local_name'      => $this->local_name,
            'type'            => $this->type,
            'description'     => $this->description,
            'symptoms'        => $this->symptoms,
            'recommendations' => RecommendationResource::collection($this->whenLoaded('recommendations')),
        ];
    }
}