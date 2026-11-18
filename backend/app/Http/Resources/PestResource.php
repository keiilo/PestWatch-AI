<?php

namespace App\Http\Resources;

use App\Support\PestText;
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
            // Sa wika ng app (Accept-Language); Filipino kapag walang salin
            'description'     => $this->when($this->description !== null, fn () => PestText::pest($this->resource, 'description')),
            'symptoms'        => $this->when($this->symptoms !== null, fn () => PestText::pest($this->resource, 'symptoms')),
            'recommendations' => RecommendationResource::collection($this->whenLoaded('recommendations')),
        ];
    }
}