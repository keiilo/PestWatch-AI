<?php

namespace App\Support;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Pag-record sa audit trail.
 *
 *   Audit::log('scan.deleted', $scan, ['pest' => 'aphids']);
 *
 * Hindi kailanman pinapabagsak ang request kapag pumalya ang pag-log (isinusulat na lang sa laravel.log).
 * Huwag maglagay ng password, token o code sa $meta.
 */
final class Audit
{
    public static function log(string $action, ?Model $subject = null, array $meta = [], ?User $actor = null): void
    {
        try {
            $request = request();
            $actor ??= auth('api')->user();

            AuditLog::create([
                'user_id' => $actor?->id,
                'action' => $action,
                'subject_type' => $subject?->getMorphClass(),
                'subject_id' => $subject?->getKey(),
                'meta' => $meta ?: null,
                'ip_address' => $request?->ip(),
                'user_agent' => $request ? substr((string) $request->userAgent(), 0, 255) : null,
            ]);
        } catch (Throwable $e) {
            Log::warning('Audit log failed', ['action' => $action, 'error' => $e->getMessage()]);
        }
    }
}
