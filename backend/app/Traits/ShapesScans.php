<?php

namespace App\Traits;

use App\Http\Resources\ScanResource;
use App\Models\Recommendation;
use App\Models\Scan;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

trait ShapesScans
{
    /**
     * Mag-load ng mga hiningi sa ?include=detections,recommendations.
     * Kung walang ?include, gagamitin ang $default.
     */
    protected function shape(Scan $scan, array $default = []): Scan
    {
        $includes = $this->requestedIncludes($default);
        $wantsDetections = in_array('detections', $includes, true);
        $wantsAdvice = in_array('recommendations', $includes, true);

        if ($wantsDetections || $wantsAdvice) {
            $scan->load('detections.pest');
        }

        if ($wantsAdvice && $scan->severity !== 'none') {
            $scan->setRelation(
                'advice',
                Recommendation::whereIn('pest_id', $scan->detections->pluck('pest_id'))
                    ->where('severity', $scan->severity)
                    ->get()
            );
        }

        // Kung recommendations lang ang hiningi, itago ang mga detections.
        if (! $wantsDetections) {
            $scan->unsetRelation('detections');
        }

        return $scan;
    }

    protected function scanPage(LengthAwarePaginator $scans): array
    {
        foreach ($scans->items() as $scan) {
            $this->shape($scan);
        }

        return [
            'items'      => ScanResource::collection($scans->items())->resolve(),
            'pagination' => [
                'current_page' => $scans->currentPage(),
                'last_page'    => $scans->lastPage(),
                'per_page'     => $scans->perPage(),
                'total'        => $scans->total(),
            ],
        ];
    }
}