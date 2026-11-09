<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'                => $this->id,
            'name'              => $this->name,
            'email'             => $this->email,
            'barangay'          => $this->barangay,
            'phone'             => $this->phone,
            'avatar_url'        => $this->avatar_url,
            // true para sa managers, false para sa iba
            'is_manager'        => (bool) $this->is_manager,
            'email_verified_at' => $this->email_verified_at,
            'scans_count'       => $this->whenCounted('scans'),
            'scans'             => ScanResource::collection($this->whenLoaded('scans')),
            'created_at'        => $this->created_at,
            'updated_at'        => $this->updated_at,
        ];
    }
}
