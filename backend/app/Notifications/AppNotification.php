<?php

namespace App\Notifications;

use Illuminate\Notifications\Notification;

/**
 * In-app na notification (naka-save sa `notifications` table).
 *
 * Ang `type` at ang datos lang ang sine-save; ang mismong mensahe ay ginagawa ng mobile app
 * para lumabas ito sa napiling wika ng user.
 *
 * Mga type:
 *  - welcome                (bagong account)
 *  - scan_ready             (tapos na ang scan)          data: scan_id, pest, confidence
 *  - high_severity          (HIGH ang severity)          data: scan_id, pest
 *  - recommendations_saved  (na-save ang IPM)            data: scan_id, pest
 *  - password_changed       (napalitan ang password)
 */
class AppNotification extends Notification
{
    public function __construct(private string $type, private array $data = [])
    {
    }

    // database: para sa 🔔 sa app; ExpoPushChannel: push sa phone kahit nakasara ang app
    public function via(object $notifiable): array
    {
        return ['database', ExpoPushChannel::class];
    }

    public function toArray(object $notifiable): array
    {
        return ['type' => $this->type] + $this->data;
    }
}
