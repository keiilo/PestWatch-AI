<?php

namespace App\Http\Controllers;

use App\Http\Filters\DetectionFilter;
use App\Http\Resources\DetectionResource;
use App\Models\Scan;

class ScanDetectionController extends Controller
{
    public function index(Scan $scan, DetectionFilter $filters)
    {
        $this->authorize('view', $scan);

        $detections = $scan->detections()
            ->with('pest')
            ->filter($filters)
            ->get();

        return $this->ok(
            DetectionResource::collection($detections)->resolve(),
            'Scan detections.'
        );
    }
}