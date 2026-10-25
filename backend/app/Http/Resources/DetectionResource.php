<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DetectionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'         => $this->id,
            'confidence' => $this->confidence,
            'bbox'       => [
                'x'      => $this->bbox_x,
                'y'      => $this->bbox_y,
                'width'  => $this->bbox_w,
                'height' => $this->bbox_h,
            ],
            'pest'       => new PestResource($this->whenLoaded('pest')),
        ];
    }
}