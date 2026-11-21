<?php

namespace Tests\Feature;

use App\Models\PushToken;
use App\Models\User;
use App\Notifications\AppNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request as HttpRequest;
use Illuminate\Support\Facades\Facade;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

/**
 * Push notifications: pag-register ng phone at pagpapadala sa Expo Push API (peke ang Expo dito).
 */
class PushNotificationTest extends TestCase
{
    use RefreshDatabase;

    private const TOKEN = 'ExponentPushToken[abc123XYZ]';

    private function loginAs(User $user): array
    {
        $token = $this->postJson('/api/v1/login', ['email' => $user->email, 'password' => 'Juan@1234'])
            ->assertOk()->json('data.token');
        $this->app['auth']->forgetGuards();
        foreach (['tymon.jwt', 'tymon.jwt.auth', 'tymon.jwt.parser'] as $abstract) {
            $this->app->forgetInstance($abstract);
            Facade::clearResolvedInstance($abstract);
        }

        return ['Authorization' => "Bearer {$token}"];
    }

    public function test_phone_can_register_and_remove_its_token(): void
    {
        $user = User::factory()->create(['password' => 'Juan@1234']);
        $auth = $this->loginAs($user);

        $this->withHeaders($auth)->postJson('/api/v1/push-tokens', ['token' => self::TOKEN, 'locale' => 'ceb', 'platform' => 'ios'])
            ->assertOk();
        $this->assertDatabaseHas('push_tokens', ['user_id' => $user->id, 'token' => self::TOKEN, 'locale' => 'ceb']);

        $this->withHeaders($auth)->deleteJson('/api/v1/push-tokens', ['token' => self::TOKEN])->assertOk();
        $this->assertDatabaseMissing('push_tokens', ['token' => self::TOKEN]);
    }

    public function test_invalid_token_is_rejected(): void
    {
        $auth = $this->loginAs(User::factory()->create(['password' => 'Juan@1234']));

        $this->withHeaders($auth)->postJson('/api/v1/push-tokens', ['token' => 'not-a-token'])->assertStatus(422);
    }

    public function test_notification_is_pushed_in_the_phone_language(): void
    {
        Http::fake(['exp.host/*' => Http::response(['data' => [['status' => 'ok', 'id' => 'ticket-1']]])]);
        $user = User::factory()->create();
        PushToken::create(['user_id' => $user->id, 'token' => self::TOKEN, 'locale' => 'en']);

        $user->notify(new AppNotification('scan_ready', ['scan_id' => 7, 'pest' => 'aphids', 'confidence' => 0.9]));

        Http::assertSent(function (HttpRequest $request) {
            $message = $request->data()[0];

            return str_contains($request->url(), 'exp.host')
                && $message['to'] === self::TOKEN
                && $message['title'] === 'Scan result is ready'
                && str_contains($message['body'], 'Aphids')
                && $message['data']['scan_id'] === 7
                && ! empty($message['data']['notification_id']);
        });
        // Nasa 🔔 pa rin ng app
        $this->assertSame(1, $user->notifications()->count());
    }

    public function test_no_push_without_a_registered_phone(): void
    {
        Http::fake();
        $user = User::factory()->create();

        $user->notify(new AppNotification('welcome'));

        Http::assertNothingSent();
    }

    public function test_uninstalled_phone_token_is_removed(): void
    {
        Http::fake(['exp.host/*' => Http::response(['data' => [
            ['status' => 'error', 'message' => 'not registered', 'details' => ['error' => 'DeviceNotRegistered']],
        ]])]);
        $user = User::factory()->create();
        PushToken::create(['user_id' => $user->id, 'token' => self::TOKEN, 'locale' => 'fil']);

        $user->notify(new AppNotification('welcome'));

        $this->assertDatabaseMissing('push_tokens', ['token' => self::TOKEN]);
    }

    public function test_push_failure_does_not_break_the_request(): void
    {
        Http::fake(['exp.host/*' => Http::response('server down', 500)]);
        $user = User::factory()->create();
        PushToken::create(['user_id' => $user->id, 'token' => self::TOKEN, 'locale' => 'fil']);

        $user->notify(new AppNotification('welcome'));

        $this->assertSame(1, $user->notifications()->count());
    }
}
