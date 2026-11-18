<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Detection;
use App\Models\Pest;
use App\Models\Scan;
use App\Models\ScanFeedback;
use App\Models\User;
use App\Notifications\AppNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Facade;
use Tests\TestCase;

/**
 * Audit trail: bawat transaksyon (archive, delete, notifications) at session (login/logout).
 */
class AuditTrailTest extends TestCase
{
    use RefreshDatabase;

    private function loginAs(User $user): string
    {
        $token = $this->postJson('/api/v1/login', ['email' => $user->email, 'password' => 'Juan@1234'])
            ->assertOk()->json('data.token');
        $this->app['auth']->forgetGuards();
        foreach (['tymon.jwt', 'tymon.jwt.auth', 'tymon.jwt.parser'] as $abstract) {
            $this->app->forgetInstance($abstract);
            Facade::clearResolvedInstance($abstract);
        }

        return $token;
    }

    private function scanWithDetection(User $user): Scan
    {
        $pest = Pest::create(['name' => 'Aphids', 'type' => 'pest']);
        $scan = Scan::create(['user_id' => $user->id, 'image_path' => 'scans/x.jpg', 'severity' => 'low']);
        Detection::create(['scan_id' => $scan->id, 'pest_id' => $pest->id, 'confidence' => 0.9]);

        return $scan;
    }

    private function actions(): array
    {
        return AuditLog::pluck('action')->all();
    }

    public function test_session_login_and_logout_are_logged_with_device(): void
    {
        $user = User::factory()->create(['password' => 'Juan@1234']);
        $token = $this->loginAs($user);

        $this->withHeader('Authorization', "Bearer {$token}")->postJson('/api/v1/logout')->assertOk();

        $login = AuditLog::where('action', 'auth.login')->first();
        $this->assertSame($user->id, $login->user_id);
        $this->assertNotNull($login->ip_address);
        $this->assertContains('auth.logout', $this->actions());
    }

    public function test_archive_and_unarchive_are_logged(): void
    {
        $user = User::factory()->create(['password' => 'Juan@1234']);
        $scan = $this->scanWithDetection($user);
        $auth = ['Authorization' => 'Bearer ' . $this->loginAs($user)];

        $this->withHeaders($auth)->patchJson("/api/v1/scans/{$scan->id}/archive")->assertOk();
        $this->withHeaders($auth)->patchJson("/api/v1/scans/{$scan->id}/unarchive")->assertOk();

        $logs = AuditLog::where('action', 'scan.updated')->where('subject_id', $scan->id)->orderBy('id')->get();
        $this->assertCount(2, $logs);
        $this->assertNull($logs[0]->meta['changes']['archived_at'][0]);
        $this->assertNotNull($logs[0]->meta['changes']['archived_at'][1]);
        $this->assertNull($logs[1]->meta['changes']['archived_at'][1]);
    }

    public function test_deleting_a_scan_logs_the_scan_and_its_detections(): void
    {
        $user = User::factory()->create(['password' => 'Juan@1234']);
        $scan = $this->scanWithDetection($user);

        $this->withHeader('Authorization', 'Bearer ' . $this->loginAs($user))
            ->deleteJson("/api/v1/scans/{$scan->id}")->assertOk();

        $this->assertContains('scan.deleted', $this->actions());
        $this->assertContains('detection.deleted', $this->actions());
        $this->assertSame('scans/x.jpg', AuditLog::where('action', 'scan.deleted')->first()->meta['values']['image_path']);
    }

    public function test_deleting_a_user_logs_every_related_record(): void
    {
        $user = User::factory()->create(['password' => 'Juan@1234']);
        $scan = $this->scanWithDetection($user);
        ScanFeedback::create(['scan_id' => $scan->id, 'user_id' => $user->id, 'type' => 'other']);

        $user->delete();

        foreach (['user.deleted', 'scan.deleted', 'detection.deleted', 'scan_feedback.deleted'] as $action) {
            $this->assertContains($action, $this->actions(), $action);
        }
        $this->assertSame(0, Scan::count());
    }

    public function test_notification_read_and_delete_are_logged(): void
    {
        $user = User::factory()->create(['password' => 'Juan@1234']);
        $user->notify(new AppNotification('scan_result', ['pest' => 'Aphids']));
        $id = $user->notifications()->first()->id;
        $auth = ['Authorization' => 'Bearer ' . $this->loginAs($user)];

        $this->withHeaders($auth)->patchJson("/api/v1/notifications/{$id}/read")->assertOk();
        $this->withHeaders($auth)->deleteJson("/api/v1/notifications/{$id}")->assertOk();
        $this->withHeaders($auth)->deleteJson('/api/v1/notifications')->assertOk();

        $this->assertContains('notification.read', $this->actions());
        $this->assertContains('notification.deleted', $this->actions());
        $this->assertContains('notification.deleted_all', $this->actions());
        $this->assertSame($user->id, AuditLog::where('action', 'notification.deleted')->first()->user_id);
    }
}
