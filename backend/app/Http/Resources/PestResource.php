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
            'description'     => $this->when($this->description !== null, $this->description),
            'symptoms'        => $this->when($this->symptoms !== null, $this->symptoms),
            'recommendations' => RecommendationResource::collection($this->whenLoaded('recommendations')),
        ];
    }
}