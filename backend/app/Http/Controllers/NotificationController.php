<?php

namespace App\Http\Controllers;

use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Notifications\DatabaseNotification;

/**
 * @group Notifications
 *
 * Mga in-app na notification ng naka-login na user.
 */
class NotificationController extends Controller
{
    /**
     * List notifications
     *
     * Pinakabago muna, 20 bawat page, kasama ang bilang ng hindi pa nababasa.
     *
     * @queryParam page integer Page number. Example: 1
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $page = $user->notifications()->latest()->paginate(20);

        return $this->ok([
            'items' => collect($page->items())->map(fn (DatabaseNotification $n) => $this->format($n))->all(),
            'unread_count' => $user->unreadNotifications()->count(),
            'pagination' => [
                'current_page' => $page->currentPage(),
                'last_page' => $page->lastPage(),
                'per_page' => $page->perPage(),
                'total' => $page->total(),
            ],
        ], 'Notifications.');
    }

    /**
     * Mark one notification as read
     */
    public function read(Request $request, string $id)
    {
        // Sariling notification lang ang mahahanap (404 kung sa iba)
        $notification = $request->user()->notifications()->findOrFail($id);
        $notification->markAsRead();
        Audit::log('notification.read', null, ['id' => $id]);

        return $this->ok($this->format($notification), 'Notification read.');
    }

    /**
     * Mark all notifications as read
     */
    public function readAll(Request $request)
    {
        $unread = $request->user()->unreadNotifications;
        $unread->markAsRead();
        Audit::log('notification.read_all', null, ['count' => $unread->count()]);

        return $this->ok(['unread_count' => 0], 'All notifications read.');
    }

    /**
     * Delete one notification
     */
    public function destroy(Request $request, string $id)
    {
        // Sariling notification lang ang mabubura (404 kung sa iba)
        $notification = $request->user()->notifications()->findOrFail($id);
        $notification->delete();
        Audit::log('notification.deleted', null, ['id' => $id, 'data' => $notification->data]);

        return $this->ok([
            'unread_count' => $request->user()->unreadNotifications()->count(),
        ], 'Notification deleted.');
    }

    /**
     * Delete all notifications
     */
    public function destroyAll(Request $request)
    {
        $count = $request->user()->notifications()->delete();
        Audit::log('notification.deleted_all', null, ['count' => $count]);

        return $this->ok(['unread_count' => 0], 'All notifications deleted.');
    }

    private function format(DatabaseNotification $n): array
    {
        return [
            'id' => $n->id,
            'type' => $n->data['type'] ?? 'general',
            'data' => collect($n->data)->except('type')->all(),
            'read' => $n->read_at !== null,
            'created_at' => $n->created_at,
        ];
    }
}
