<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\Request;

/**
 * @group Audit trail
 *
 * Talaan ng mahahalagang aksyon (login, pagbura, pagbabago ng user at iba pa). Para lang sa managers.
 */
class AuditLogController extends Controller
{
    /**
     * List audit logs
     *
     * Pinakabago muna. Kailangan ang users:read (managers).
     *
     * @queryParam filter[action] string Eksakto o simula ng action (hal. auth. o scan.deleted). Example: auth.
     * @queryParam filter[user_id] integer User na gumawa ng aksyon. Example: 1
     * @queryParam filter[from] date Mula sa petsang ito. Example: 2026-11-01
     * @queryParam filter[to] date Hanggang sa petsang ito. Example: 2026-11-30
     * @queryParam page integer Page number. Example: 1
     */
    public function index(Request $request)
    {
        $this->authorize('viewAny', User::class);

        $filter = $request->validate([
            'filter.action' => ['sometimes', 'string', 'max:64'],
            'filter.user_id' => ['sometimes', 'integer'],
            'filter.from' => ['sometimes', 'date'],
            'filter.to' => ['sometimes', 'date'],
        ])['filter'] ?? [];

        $logs = AuditLog::query()
            ->with('user:id,name,email')
            ->when($filter['action'] ?? null, function ($q, $action) {
                // "auth." = lahat ng auth.*; "scan.deleted" = eksakto
                str_ends_with($action, '.')
                    ? $q->where('action', 'like', addcslashes($action, '%_') . '%')
                    : $q->where('action', $action);
            })
            ->when($filter['user_id'] ?? null, fn ($q, $id) => $q->where('user_id', $id))
            ->when($filter['from'] ?? null, fn ($q, $d) => $q->where('created_at', '>=', $d))
            ->when($filter['to'] ?? null, fn ($q, $d) => $q->where('created_at', '<=', $d . ' 23:59:59'))
            ->latest('id')
            ->paginate(20);

        return $this->ok([
            'items' => collect($logs->items())->map(fn (AuditLog $log) => [
                'id' => $log->id,
                'action' => $log->action,
                'user' => $log->user ? ['id' => $log->user->id, 'name' => $log->user->name, 'email' => $log->user->email] : null,
                'subject_type' => $log->subject_type ? class_basename($log->subject_type) : null,
                'subject_id' => $log->subject_id,
                'meta' => $log->meta,
                'ip_address' => $log->ip_address,
                'user_agent' => $log->user_agent,
                'created_at' => $log->created_at,
            ])->all(),
            'pagination' => [
                'current_page' => $logs->currentPage(),
                'last_page' => $logs->lastPage(),
                'per_page' => $logs->perPage(),
                'total' => $logs->total(),
            ],
        ], 'Audit logs.');
    }
}
