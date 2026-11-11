<?php

namespace App\Http\Controllers;

use App\Http\Filters\DetectionFilter;
use App\Http\Resources\DetectionResource;
use App\Models\Scan;

/**
 * @group Scans
 */
class ScanDetectionController extends Controller
{
    /**
     * List detections of a scan
     *
     * @queryParam filter[pest] string Pangalan ng peste. Example: aphids
     * @queryParam filter[type] string pest, disease, defect o healthy. Example: pest
     * @queryParam filter[min_confidence] number 0.6 o 60. Example: 0.6
     * @queryParam sort string confidence. Example: -confidence
     */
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
