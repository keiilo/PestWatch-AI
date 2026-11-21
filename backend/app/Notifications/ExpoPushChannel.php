<?php

namespace App\Notifications;

use App\Models\PushToken;
use App\Models\User;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Throwable;

/**
 * Nagpapadala ng push notification sa phone ng user gamit ang Expo Push API, para dumating ito
 * kahit nakasara ang app. Ang text ay nasa wika ng bawat phone (lang/{locale}/notifications.php).
 * Hindi kailanman pinapabagsak ang request kapag pumalya ang push (log lang).
 */
class ExpoPushChannel
{
    public function send(object $notifiable, Notification $notification): void
    {
        if (! $notifiable instanceof User || ! config('services.expo.push_enabled')) {
            return;
        }

        $tokens = PushToken::where('user_id', $notifiable->id)->get();
        if ($tokens->isEmpty() || ! method_exists($notification, 'toArray')) {
            return;
        }

        $payload = $notification->toArray($notifiable);
        $messages = $tokens->map(fn (PushToken $t) => $this->message($t, $payload, $notification->id))->values();

        try {
            $response = Http::timeout(5)
                ->acceptJson()
                ->post(config('services.expo.push_url'), $messages->all());

            // Phone na hindi na naka-register (hal. na-uninstall ang app): tanggalin ang token
            foreach ($response->json('data', []) as $i => $ticket) {
                if (($ticket['details']['error'] ?? null) === 'DeviceNotRegistered' && isset($tokens[$i])) {
                    $tokens[$i]->delete();
                }
            }
        } catch (Throwable $e) {
            Log::warning('Expo push failed', ['error' => $e->getMessage()]);
        }
    }

    private function message(PushToken $token, array $payload, ?string $notificationId): array
    {
        $type = $payload['type'] ?? 'welcome';
        $pestName = $payload['pest'] ?? null;
        $key = $type === 'scan_ready' && ! $pestName ? 'scan_ready_none' : $type;

        $messages = trans('notifications.messages', [], $token->locale);
        $pests = trans('notifications.pests', [], $token->locale);
        $text = is_array($messages) ? ($messages[$key] ?? null) : null;
        $pest = '';
        if ($pestName) {
            $translated = is_array($pests) ? ($pests[$pestName] ?? null) : null;
            $pest = $translated ?? Str::headline($pestName);
        }

        return [
            'to' => $token->token,
            'title' => $text['title'] ?? 'PestWatch AI',
            'body' => str_replace(':pest', $pest, $text['body'] ?? ''),
            'sound' => 'default',
            'priority' => 'high',
            'channelId' => 'pestwatch',
            // Pagpindot: bubuksan ng app ang resulta at mamarkahang nabasa
            'data' => [
                'notification_id' => $notificationId,
                'scan_id' => $payload['scan_id'] ?? null,
                'type' => $type,
            ],
        ];
    }
}
