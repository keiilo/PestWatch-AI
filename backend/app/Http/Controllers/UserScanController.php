<?php

namespace App\Http\Controllers;

use App\Http\Filters\ScanFilter;
use App\Http\Resources\ScanResource;
use App\Models\Scan;
use App\Models\User;
use App\Traits\ShapesScans;
use Illuminate\Support\Facades\Storage;

class UserScanController extends Controller
{
    use ShapesScans;

    public function index(User $user, ScanFilter $filters)
    {
        $this->authorize('viewScans', $user);

        $scans = $user->scans()
            ->filter($filters)
            ->paginate(20);

        return $this->ok($this->scanPage($scans), 'Scan history.');
    }

    public function show(User $user, Scan $scan)
    {
        $this->authorize('viewScans', $user);
        $this->authorize('view', $scan);

        return $this->ok(
            (new ScanResource($this->shape($scan, ['detections', 'recommendations'])))->resolve(),
            'Scan details.'
        );
    }

    public function destroy(User $user, Scan $scan)
    {
        $this->authorize('viewScans', $user);
        $this->authorize('delete', $scan);

        Storage::disk('public')->delete($scan->image_path);
        $scan->delete();

        return $this->ok([], 'Scan deleted.');
    }
}