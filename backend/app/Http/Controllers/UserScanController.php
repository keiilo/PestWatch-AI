<?php

namespace App\Http\Controllers;

use App\Support\Audit;
use App\Http\Filters\ScanFilter;
use App\Http\Resources\ScanResource;
use App\Models\Scan;
use App\Models\User;
use App\Traits\ShapesScans;
use Illuminate\Support\Facades\Storage;

/**
 * @group User Scans
 *
 * Mga scan ng isang user (nested resource). Sariling scans lang.
 */
class UserScanController extends Controller
{
    use ShapesScans;

    /**
     * List scans of a user
     *
     * @queryParam sort string scanned_at, damage_percent, severity o created_at. Example: -scanned_at
     * @queryParam page integer Page number. Example: 1
     */
    public function index(User $user, ScanFilter $filters)
    {
        $this->authorize('viewScans', $user);

        $scans = $user->scans()
            ->filter($filters)
            ->paginate(20);

        return $this->ok($this->scanPage($scans), 'Scan history.');
    }

    /**
     * Show a scan of a user
     */
    public function show(User $user, Scan $scan)
    {
        $this->authorize('viewScans', $user);
        $this->authorize('view', $scan);

        return $this->ok(
            (new ScanResource($this->shape($scan, ['detections', 'recommendations'])))->resolve(),
            'Scan details.'
        );
    }

    /**
     * Delete a scan of a user
     *
     * Kailangan ang scans:delete.
     */
    public function destroy(User $user, Scan $scan)
    {
        $this->authorize('viewScans', $user);
        $this->authorize('delete', $scan);

        Audit::log('scan.deleted', $scan, ['owner_id' => $scan->user_id]);
        Storage::disk('public')->delete(array_filter([$scan->image_path, $scan->marked_image_path]));
        $scan->delete();

        return $this->ok([], 'Scan deleted.');
    }
}