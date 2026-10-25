<?php

namespace App\Http\Controllers;

use App\Http\Resources\DetectionResource;
use App\Http\Resources\ScanResource;
use App\Models\Pest;
use App\Models\Recommendation;
use App\Models\Scan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

class ScanController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'image'      => 'required|image|mimes:jpg,jpeg,png|max:5120',
            'plant_part' => 'nullable|in:leaf,stem,fruit,whole',
            'variety'    => 'nullable|string|max:100',
            'location'   => 'nullable|string|max:255',
        ]);

        $file = $request->file('image');
        $path = $file->store('scans', 'public');

        if (config('services.ai.mock')) {
            $labels = ['aphids', 'whiteflies', 'leaf_spot', 'fruit_shoot_borer'];
            $result = [
                'quality_ok' => true,
                'detections' => [[
                    'label' => $labels[array_rand($labels)],
                    'confidence' => 0.85,
                    'bbox' => [100, 100, 200, 200],
                ]],
                'damage_percent' => 18.4,
                'severity' => 'moderate',
            ];
        } else {
            try {
                $response = Http::timeout(30)
                    ->attach('file', file_get_contents($file->getRealPath()), $file->getClientOriginalName())
                    ->post(config('services.ai.url') . '/predict');
            } catch (\Throwable $e) {
                Storage::disk('public')->delete($path);
                return $this->error('Hindi maabot ang AI service.', 502);
            }

            if ($response->failed()) {
                Storage::disk('public')->delete($path);
                return $this->error('May error sa AI service.', 502);
            }

            $result = $response->json();
        }

        if (! ($result['quality_ok'] ?? false)) {
            Storage::disk('public')->delete($path);
            return $this->error('Malabo o madilim ang litrato. Pakikuha ulit.', 422);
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

        $this->loadIncludes($scan, ['detections', 'recommendations']);

        return $this->ok(
            (new ScanResource($scan))->resolve(),
            'Scan completed.',
            201
        );
    }

    public function index(Request $request)
    {
        $includes = $this->includes($request);

        $query = Scan::where('user_id', $request->user()->id)
            ->latest('scanned_at');

        $scans = $query->paginate(20);

        foreach ($scans->items() as $scan) {
            $this->loadIncludes($scan, $includes);
        }

        return $this->ok([
            'items'      => ScanResource::collection($scans->items())->resolve(),
            'pagination' => [
                'current_page' => $scans->currentPage(),
                'last_page'    => $scans->lastPage(),
                'per_page'     => $scans->perPage(),
                'total'        => $scans->total(),
            ],
        ], 'Scan history.');
    }

    public function show(Request $request, Scan $scan)
    {
        abort_unless($scan->user_id === $request->user()->id, 403);

        $this->loadIncludes($scan, $this->includes($request, 'detections,recommendations'));

        return $this->ok(
            (new ScanResource($scan))->resolve(),
            'Scan details.'
        );
    }

    public function detections(Request $request, Scan $scan)
    {
        abort_unless($scan->user_id === $request->user()->id, 403);

        $scan->load('detections.pest');

        return $this->ok(
            DetectionResource::collection($scan->detections)->resolve(),
            'Scan detections.'
        );
    }

    /**
     * Mag-load lang ng mga relasyon na hiningi sa ?include=...
     */
    private function loadIncludes(Scan $scan, array $includes): void
    {
        $wantsDetections     = in_array('detections', $includes);
        $wantsRecommendations = in_array('recommendations', $includes);

        if ($wantsDetections || $wantsRecommendations) {
            $scan->load('detections.pest');
        }

        if ($wantsRecommendations && $scan->severity !== 'none') {
            $scan->setRelation(
                'advice',
                Recommendation::whereIn('pest_id', $scan->detections->pluck('pest_id'))
                    ->where('severity', $scan->severity)
                    ->get()
            );
        }

        // Kung detections lang ang hiningi, itago ang mga detections
        // kapag recommendations lang ang hiningi.
        if (! $wantsDetections && $wantsRecommendations) {
            $scan->unsetRelation('detections');
        }
    }
}