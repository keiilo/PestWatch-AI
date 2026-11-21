<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

/**
 * Continue with Google: iche-check ang Google ID token (peke ang Google dito), tapos login o bagong account.
 */
class GoogleAuthTest extends TestCase
{
    use RefreshDatabase;

    private const CLIENT = 'web-client-123.apps.googleusercontent.com';

    protected function setUp(): void
    {
        parent::setUp();
        config(['services.google.client_ids' => self::CLIENT]);
    }

    private function fakeGoogle(array $claims, int $status = 200): void
    {
        Http::fake(['oauth2.googleapis.com/*' => Http::response(array_merge([
            'iss' => 'https://accounts.google.com',
            'aud' => self::CLIENT,
            'email' => 'maria@gmail.com',
            'email_verified' => 'true',
            'name' => 'Maria Santos',
        ], $claims), $status)]);
    }

    public function test_new_google_user_gets_an_account(): void
    {
        $this->fakeGoogle([]);

        $res = $this->postJson('/api/v1/auth/google', ['id_token' => 'good-token'])->assertCreated();

        $this->assertTrue($res->json('data.is_new'));
        $this->assertNotEmpty($res->json('data.token'));
        $this->assertDatabaseHas('users', ['email' => 'maria@gmail.com', 'name' => 'Maria Santos']);
        $this->assertTrue(AuditLog::where('action', 'auth.register')->exists());
    }

    public function test_existing_user_logs_in_with_google(): void
    {
        $user = User::factory()->create(['email' => 'maria@gmail.com']);
        $this->fakeGoogle(['email' => 'Maria@Gmail.com']);

        $res = $this->postJson('/api/v1/auth/google', ['id_token' => 'good-token'])->assertOk();

        $this->assertFalse($res->json('data.is_new'));
        $this->assertSame($user->id, $res->json('data.user.id'));
        $this->assertSame(1, User::count());
    }

    public function test_token_for_another_app_is_rejected(): void
    {
        $this->fakeGoogle(['aud' => 'someone-elses-app.apps.googleusercontent.com']);

        $this->postJson('/api/v1/auth/google', ['id_token' => 'other-app'])->assertStatus(401);
        $this->assertSame(0, User::count());
    }

    public function test_invalid_or_expired_token_is_rejected(): void
    {
        $this->fakeGoogle(['error' => 'invalid_token'], 400);

        $this->postJson('/api/v1/auth/google', ['id_token' => 'bad'])->assertStatus(401);
    }

    public function test_unverified_email_is_rejected(): void
    {
        $this->fakeGoogle(['email_verified' => 'false']);

        $this->postJson('/api/v1/auth/google', ['id_token' => 'unverified'])->assertStatus(401);
    }

    public function test_disabled_when_not_configured(): void
    {
        config(['services.google.client_ids' => '']);

        $this->postJson('/api/v1/auth/google', ['id_token' => 'x'])->assertStatus(503);
    }
}
