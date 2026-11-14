<?php

namespace App\Http\Controllers;

use App\Support\Audit;
use App\Http\Filters\ScanFilter;
use App\Http\Requests\ReplaceScanRequest;
use App\Http\Requests\StoreScanRequest;
use App\Http\Requests\UpdateScanRequest;
use App\Http\Resources\ScanResource;
use App\Models\Pest;
use App\Models\Scan;
use App\Notifications\AppNotification;
use App\Services\ScanAnalyzer;
use App\Traits\ShapesScans;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/**
 * @group Scans
 *
 * Pag-scan ng larawan at ang scan history ng naka-login na user.
 */
class ScanController extends Controller
{
    use ShapesScans;

    /**
     * Create a scan
     *
     * Ina-upload ang larawan at sinusuri ng AI service. Kapag malabo o madilim ang larawan,
     * 422 na may error source na quality ang sagot (kailangan ang scans:create).
     */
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

        // Larawang may marka ng pinsala mula sa AI (crop damage), kasama ng orihinal
        $markedPath = null;
        $marked = ! empty($result['marked_image']) ? base64_decode($result['marked_image'], true) : false;
        if ($marked !== false) {
            $markedPath = 'scans/marked/' . pathinfo($path, PATHINFO_FILENAME) . '.jpg';
            Storage::disk('public')->put($markedPath, $marked);
        }

        $scan = DB::transaction(function () use ($request, $data, $path, $markedPath, $result) {
            $scan = Scan::create([
                'user_id'        => $request->user()->id,
                'image_path'     => $path,
                'marked_image_path' => $markedPath,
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

        Audit::log('scan.created', $scan, [
            'severity' => $scan->severity,
            'damage_percent' => $scan->damage_percent,
        ]);

        // Notification: tapos na ang scan (kasama ang pinakamalamang na peste)
        $top = $scan->detections()->with('pest')->orderByDesc('confidence')->first();
        // Kapag mababa sa 60% (pareho ng threshold sa app), "walang nakumpirmang peste" ang mensahe
        $confirmed = $top && (float) $top->confidence >= 0.6;
        $request->user()->notify(new AppNotification('scan_ready', [
            'scan_id' => $scan->id,
            'pest' => $confirmed ? $top->pest?->name : null,
            'confidence' => $top ? round((float) $top->confidence, 4) : null,
        ]));

        // Babala agad kung HIGH na ang severity mula sa AI
        if ($scan->severity === 'high') {
            $request->user()->notify(new AppNotification('high_severity', [
                'scan_id' => $scan->id,
                'pest' => $top?->pest?->name,
            ]));
        }

        return $this->ok(
            (new ScanResource($this->shape($scan, ['detections', 'recommendations'])))->resolve(),
            'Scan completed.',
            201
        );
    }

    /**
     * List my scans
     *
     * Paginated (20 bawat page) na scan history (kailangan ang scans:read).
     *
     * @queryParam filter[severity] string none, low, moderate o high. Example: moderate,high
     * @queryParam filter[plant_part] string leaf, stem, fruit o whole. Example: leaf
     * @queryParam filter[variety] string Variety ng halaman. Example: mistisa
     * @queryParam filter[pest] string Pangalan ng peste. Example: aphids
     * @queryParam filter[type] string pest, disease, defect o healthy. Example: pest
     * @queryParam filter[search] string Bahagi ng pangalan ng peste. Example: aphid
     * @queryParam filter[min_damage] number Minimum na damage percent. Example: 20
     * @queryParam filter[date_from] string Petsa (Y-m-d). Example: 2026-10-01
     * @queryParam filter[date_to] string Petsa (Y-m-d). Example: 2026-10-31
     * @queryParam sort string scanned_at, damage_percent, severity o created_at. Lagyan ng - para pababa. Example: -scanned_at
     * @queryParam filter[archived] string true (naka-archive lang), false, o all. Default: nakatago ang naka-archive. Example: true
     * @queryParam include string detections, recommendations. Example: detections
     * @queryParam page integer Page number. Example: 1
     */
    public function index(Request $request, ScanFilter $filters)
    {
        $this->authorize('viewAny', Scan::class);

        $scans = Scan::where('user_id', $request->user()->id)
            ->filter($filters)
            ->paginate(20);

        return $this->ok($this->scanPage($scans), 'Scan history.');
    }

    /**
     * Show a scan
     *
     * @queryParam include string detections, recommendations (default: pareho). Example: detections
     */
    public function show(Scan $scan)
    {
        $this->authorize('view', $scan);

        return $this->ok(
            (new ScanResource($this->shape($scan, ['detections', 'recommendations'])))->resolve(),
            'Scan details.'
        );
    }

    /**
     * Replace a scan
     *
     * PUT: kailangang present ang lahat ng field (kailangan ang scans:update).
     */
    public function replace(ReplaceScanRequest $request, Scan $scan)
    {
        $this->authorize('replace', $scan);

        $scan->update($request->validated());
        Audit::log('scan.replaced', $scan, ['fields' => array_keys($request->validated())]);

        return $this->ok(
            (new ScanResource($this->shape($scan, ['detections', 'recommendations'])))->resolve(),
            'Scan replaced.'
        );
    }

    /**
     * Update a scan
     *
     * PATCH: ang ipinadala lang na field ang babaguhin (kailangan ang scans:update).
     */
    public function update(UpdateScanRequest $request, Scan $scan)
    {
        $this->authorize('update', $scan);

        $changes = $request->validated();

        if ($changes === []) {
            return $this->error('Walang ipinadalang pagbabago.', 422);
        }

        $scan->update($changes);
        Audit::log('scan.updated', $scan, ['fields' => array_keys($changes)]);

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

        $wasHigh = $scan->severity === 'high';
        $before = $scan->severity;
        $scan->update(['severity' => $data['severity']]);
        Audit::log('scan.severity_changed', $scan, ['from' => $before, 'to' => $data['severity']]);

        // Notification: babala kapag naging HIGH ang severity
        if ($data['severity'] === 'high' && ! $wasHigh) {
            $request->user()->notify(new AppNotification('high_severity', [
                'scan_id' => $scan->id,
                'pest' => $this->topPestName($scan),
            ]));
        }

        return $this->ok(
            (new ScanResource($this->shape($scan, ['detections', 'recommendations'])))->resolve(),
            'Severity updated.'
        );
    }

    /**
     * Archive a scan
     *
     * Itinatago ang scan sa Scan History (hindi binubura). Kailangan ang scans:update.
     */
    public function archive(Scan $scan)
    {
        $this->authorize('update', $scan);

        $scan->update(['archived_at' => now()]);
        Audit::log('scan.archived', $scan);

        return $this->ok((new ScanResource($scan))->resolve(), 'Scan archived.');
    }

    /**
     * Unarchive a scan
     *
     * Ibinabalik ang naka-archive na scan sa Scan History. Kailangan ang scans:update.
     */
    public function unarchive(Scan $scan)
    {
        $this->authorize('update', $scan);

        $scan->update(['archived_at' => null]);
        Audit::log('scan.unarchived', $scan);

        return $this->ok((new ScanResource($scan))->resolve(), 'Scan unarchived.');
    }

    /**
     * Delete a scan
     *
     * Kailangan ang scans:delete.
     */
    public function destroy(Scan $scan)
    {
        $this->authorize('delete', $scan);

        Audit::log('scan.deleted', $scan, ['owner_id' => $scan->user_id]);
        Storage::disk('public')->delete(array_filter([$scan->image_path, $scan->marked_image_path]));
        $scan->delete();

        return $this->ok([], 'Scan deleted.');
    }

    /**
     * Save recommendations
     *
     * Mina-markahan na na-save ang recommendations ng scan.
     */
    public function saveRecommendations(Scan $scan)
    {
        $this->authorize('update', $scan);

        $alreadySaved = $scan->recommendations_saved_at !== null;
        $scan->update(['recommendations_saved_at' => now()]);

        // Notification: na-save ang IPM recommendations (isang beses lang bawat scan)
        if (! $alreadySaved) {
            $scan->user->notify(new AppNotification('recommendations_saved', [
                'scan_id' => $scan->id,
                'pest' => $this->topPestName($scan),
            ]));
        }

        return $this->ok(
            (new ScanResource($this->shape($scan, ['detections', 'recommendations'])))->resolve(),
            'Recommendations saved.'
        );
    }

    // Pangalan ng pinakamalamang na peste o sakit sa scan (para sa notification)
    private function topPestName(Scan $scan): ?string
    {
        return $scan->detections()->with('pest')->orderByDesc('confidence')->first()?->pest?->name;
    }
}
