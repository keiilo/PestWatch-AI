<?php

namespace App\Http\Controllers;

use App\Http\Filters\DetectionFilter;
use App\Http\Resources\DetectionResource;
use App\Models\Scan;
use Illuminate\Http\Request;

class ScanDetectionController extends Controller
{
    public function index(Request $request, Scan $scan, DetectionFilter $filters)
    {
        abort_unless($scan->user_id === $request->user()->id, 403);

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