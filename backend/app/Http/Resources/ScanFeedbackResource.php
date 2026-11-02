<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ScanFeedbackResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'             => $this->id,
            'scan_id'        => $this->scan_id,
            'type'           => $this->type,
            'comment'        => $this->when($this->comment !== null, $this->comment),
            'suggested_pest' => new PestResource($this->whenLoaded('suggestedPest')),
            'created_at'     => $this->created_at,
        ];
    }
}