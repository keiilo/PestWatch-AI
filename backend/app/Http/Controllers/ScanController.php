<?php

namespace App\Http\Controllers;

use App\Http\Filters\ScanFilter;
use App\Http\Requests\ReplaceScanRequest;
use App\Http\Requests\StoreScanRequest;
use App\Http\Requests\UpdateScanRequest;
use App\Http\Resources\ScanResource;
use App\Models\Pest;
use App\Models\Scan;
use App\Services\ScanAnalyzer;
use App\Traits\ShapesScans;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ScanController extends Controller
{
    use ShapesScans;

    public function store(StoreScanRequest $request, ScanAnalyzer $analyzer)
    {
        $this->authorize('create', Scan::class);

        $data = $request->validated();
        $file = $request->file('image');
        $path = $file->store('scans', 'public');

        try {
            $result = $analyzer->analyze($file);
        } catch (\Throwable $e) {
            Storage::disk('public')->delete($path);
            return $this->error('Hindi maabot o may error ang AI service.', 502);
        }

        if (! ($result['quality_ok'] ?? false)) {
            Storage::disk('public')->delete($path);
            // source "quality": ito ang hinahanap ng mobile para ipakita ang retake warning
            return $this->error(
                'Your photo may be too dark or blurry. Please take another photo.',
                422,
                'quality'
            );
        }

        $scan = DB::transaction(function () use ($request, $data, $path, $result) {
            $scan = Scan::create([
                'user_id'        => $request->user()->id,
                'image_path'     => $path,
                'plant_part'     => $data['plant_part'] ?? null,
                'variety'        => $data['variety'] ?? null,
                'location'       => $data['location'] ?? null,
                'severity'       => $result['severity'] ?? 'none',
                'damage_percent' => $result['damage_percent'] ?? 0,
                'scanned_at'     => now(),
            ]);

            foreach ($result['detections'] ?? [] as $d) {
                $pest = Pest::where('name', $d['label'])->first();
                if (! $pest) {
                    continue;
                }
                $bbox = $d['bbox'] ?? [null, null, null, null];
                $scan->detections()->create([
                    'pest_id'    => $pest->id,
                    'confidence' => $d['confidence'],
                    'bbox_x'     => $bbox[0],
                    'bbox_y'     => $bbox[1],
                    'bbox_w'     => $bbox[2],
                    'bbox_h'     => $bbox[3],
                ]);
            }

            return $scan;
        });

        return $this->ok(
            (new ScanResource($this->shape($scan, ['detections', 'recommendations'])))->resolve(),
            'Scan completed.',
            201
        );
    }

    public function index(Request $request, ScanFilter $filters)
    {
        $this->authorize('viewAny', Scan::class);

        $scans = Scan::where('user_id', $request->user()->id)
            ->filter($filters)
            ->paginate(20);

        return $this->ok($this->scanPage($scans), 'Scan history.');
    }

    public function show(Scan $scan)
    {
        $this->authorize('view', $scan);

        return $this->ok(
            (new ScanResource($this->shape($scan, ['detections', 'recommendations'])))->resolve(),
            'Scan details.'
        );
    }

    public function replace(ReplaceScanRequest $request, Scan $scan)
    {
        $this->authorize('replace', $scan);

        $scan->update($request->validated());

        return $this->ok(
            (new ScanResource($this->shape($scan, ['detections', 'recommendations'])))->resolve(),
            'Scan replaced.'
        );
    }

    public function update(UpdateScanRequest $request, Scan $scan)
    {
        $this->authorize('update', $scan);

        $changes = $request->validated();

        if ($changes === []) {
            return $this->error('Walang ipinadalang pagbabago.', 422);
        }

        $scan->update($changes);

        return $this->ok(
            (new ScanResource($this->shape($scan, ['detections', 'recommendations'])))->resolve(),
            'Scan updated.'
        );
    }

    /**
     * Manual na pagtatakda ng severity mula sa damage screen ng mobile app.
     */
    public function updateSeverity(Request $request, Scan $scan)
    {
        $this->authorize('update', $scan);

        $data = $request->validate([
            'severity' => ['required', 'in:none,low,moderate,high'],
        ]);

        $scan->update(['severity' => $data['severity']]);

        return $this->ok(
            (new ScanResource($this->shape($scan, ['detections', 'recommendations'])))->resolve(),
            'Severity updated.'
        );
    }

    public function destroy(Scan $scan)
    {
        $this->authorize('delete', $scan);

        Storage::disk('public')->delete($scan->image_path);
        $scan->delete();

        return $this->ok([], 'Scan deleted.');
    }

    public function saveRecommendations(Scan $scan)
    {
        $this->authorize('update', $scan);

        $scan->update(['recommendations_saved_at' => now()]);

        return $this->ok(
            (new ScanResource($this->shape($scan, ['detections', 'recommendations'])))->resolve(),
            'Recommendations saved.'
        );
    }
}