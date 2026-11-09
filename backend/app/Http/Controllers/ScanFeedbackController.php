<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreScanFeedbackRequest;
use App\Http\Resources\ScanFeedbackResource;
use App\Models\Scan;
use Illuminate\Http\Request;

/**
 * @group Scan Feedback
 *
 * Feedback ng user sa resulta ng AI (sariling scan lang).
 */
class ScanFeedbackController extends Controller
{
    /**
     * List feedback of a scan
     */
    public function index(Request $request, Scan $scan)
    {
        abort_unless($scan->user_id === $request->user()->id, 403);

        $feedback = $scan->feedback()
            ->with('suggestedPest')
            ->latest()
            ->get();

        return $this->ok(
            ScanFeedbackResource::collection($feedback)->resolve(),
            'Scan feedback.'
        );
    }

    /**
     * Send feedback
     *
     * Kailangan ang feedback:create.
     */
    public function store(StoreScanFeedbackRequest $request, Scan $scan)
    {
        $feedback = $scan->feedback()->create([
            'user_id' => $request->user()->id,
            ...$request->validated(),
        ]);

        return $this->ok(
            (new ScanFeedbackResource($feedback->load('suggestedPest')))->resolve(),
            'Feedback submitted. Thank you!',
            201
        );
    }
}