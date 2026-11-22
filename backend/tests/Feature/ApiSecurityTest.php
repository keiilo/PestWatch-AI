<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\User;
use App\Support\TokenCookie;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Facade;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * Best practices sa API security: rate limiting, HTTP-only cookie (JWT), bcrypt at audit trail.
 */
class ApiSecurityTest extends TestCase
{
    use RefreshDatabase;

    private function farmer(array $attrs = []): User
    {
        return User::factory()->create(array_merge(['password' => 'Juan@1234'], $attrs));
    }

    private function login(User $user, string $password = 'Juan@1234')
    {
        $response = $this->postJson('/api/v1/login', ['email' => $user->email, 'password' => $password]);
        $this->freshAuth();

        return $response;
    }

    // Sa tests iisang app ang lahat ng request: kalimutan ang naka-cache na user ng JWT guard,
    // gaya ng bagong request sa totoong server
    private function freshAuth(): void
    {
        $this->app['auth']->forgetGuards();
        // Ang JWT library ay may sariling naka-cache na token at request
        foreach (['tymon.jwt', 'tymon.jwt.auth', 'tymon.jwt.parser'] as $abstract) {
            $this->app->forgetInstance($abstract);
            Facade::clearResolvedInstance($abstract);
        }
    }

    public function test_missing_token_without_accept_header_returns_401_json(): void
    {
        // Walang "Accept: application/json" (gaya ng bagong request sa Postman)
        $response = $this->get('/api/v1/scans');

        $response->assertStatus(401)->assertJsonPath('message', 'Unauthenticated');
    }

    public function test_password_is_stored_as_bcrypt_hash(): void
    {
        $user = $this->farmer();

        $this->assertNotSame('Juan@1234', $user->password);
        $this->assertStringStartsWith('$2y$', $user->password); // bcrypt (may sariling salt)
        $this->assertTrue(Hash::check('Juan@1234', $user->password));
    }

    public function test_login_sets_http_only_jwt_cookie(): void
    {
        $response = $this->login($this->farmer())->assertOk();

        $cookie = collect($response->headers->getCookies())->firstWhere(fn ($c) => $c->getName() === TokenCookie::NAME);
        $this->assertNotNull($cookie, 'Walang JWT cookie');
        $this->assertTrue($cookie->isHttpOnly());
        $this->assertSame('strict', $cookie->getSameSite());
        $this->assertSame($response->json('data.token'), $cookie->getValue());
    }

    public function test_jwt_cookie_authenticates_without_header(): void
    {
        $token = $this->login($this->farmer())->json('data.token');

        // withCredentials: ipadala ang cookie sa JSON request (gaya ng browser na may credentials)
        $this->withCredentials()
            ->withUnencryptedCookie(TokenCookie::NAME, $token)
            ->getJson('/api/v1/me')
            ->assertOk();
    }

    public function test_logout_clears_cookie(): void
    {
        $token = $this->login($this->farmer())->json('data.token');

        $response = $this->withHeader('Authorization', "Bearer {$token}")->postJson('/api/v1/logout')->assertOk();

        $cookie = collect($response->headers->getCookies())->firstWhere(fn ($c) => $c->getName() === TokenCookie::NAME);
        $this->assertNotNull($cookie);
        $this->assertTrue($cookie->isCleared());
    }

    public function test_login_is_rate_limited_with_429(): void
    {
        $user = $this->farmer();

        for ($i = 0; $i < 5; $i++) {
            $this->login($user, 'Wrong@1234')->assertStatus(401);
        }

        $this->login($user, 'Wrong@1234')
            ->assertStatus(429)
            ->assertHeader('Retry-After')
            ->assertJsonPath('errors.0.source', 'rate_limit');
    }

    public function test_api_is_rate_limited_at_60_per_minute(): void
    {
        for ($i = 0; $i < 60; $i++) {
            $this->getJson('/api/v1/pests')->assertOk();
        }

        $this->getJson('/api/v1/pests')->assertStatus(429);
    }

    public function test_audit_trail_records_logins(): void
    {
        $user = $this->farmer();

        $this->login($user, 'Wrong@1234');
        $this->login($user)->assertOk();

        $this->assertDatabaseHas('audit_logs', ['action' => 'auth.login_failed', 'subject_id' => $user->id]);
        $this->assertDatabaseHas('audit_logs', ['action' => 'auth.login', 'user_id' => $user->id]);
        $this->assertNotNull(AuditLog::where('action', 'auth.login')->value('ip_address'));
    }

    public function test_only_managers_can_read_audit_logs(): void
    {
        $farmer = $this->farmer();
        $manager = $this->farmer();
        $manager->forceFill(['is_manager' => true])->save();

        $farmerToken = $this->login($farmer)->json('data.token');
        $this->withHeader('Authorization', "Bearer {$farmerToken}")
            ->getJson('/api/v1/audit-logs')
            ->assertForbidden();
        $this->freshAuth();

        $managerToken = $this->login($manager)->json('data.token');
        $this->withHeader('Authorization', "Bearer {$managerToken}")
            ->getJson('/api/v1/audit-logs?filter[action]=auth.')
            ->assertOk()
            ->assertJsonPath('data.items.0.action', 'auth.login')
            ->assertJsonStructure(['data' => ['items', 'pagination' => ['current_page', 'total']]]);
    }

    public function test_every_api_request_is_audited(): void
    {
        $this->getJson('/api/v1/pests')->assertOk();

        $log = AuditLog::where('action', 'http.request')->latest('id')->first();
        $this->assertNotNull($log);
        $this->assertSame('GET', $log->meta['method']);
        $this->assertSame('/api/v1/pests', $log->meta['path']);
        $this->assertSame(200, $log->meta['status']);
    }

    public function test_data_changes_are_audited_with_old_and_new_values(): void
    {
        $user = $this->farmer(['name' => 'Juan']);
        $token = $this->login($user)->json('data.token');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->patchJson('/api/v1/me', ['name' => 'Juan Dela Cruz'])
            ->assertOk();

        $log = AuditLog::where('action', 'user.updated')->latest('id')->first();
        $this->assertNotNull($log);
        $this->assertSame($user->id, $log->user_id);
        $this->assertSame(['Juan', 'Juan Dela Cruz'], $log->meta['changes']['name']);
    }

    public function test_passwords_are_never_written_to_the_audit_log(): void
    {
        $this->postJson('/api/v1/register', [
            'name' => 'Maria',
            'email' => 'maria@example.com',
            'password' => 'Maria@1234',
            'password_confirmation' => 'Maria@1234',
        ])->assertCreated();

        $created = AuditLog::where('action', 'user.created')->latest('id')->first();
        $this->assertSame('***', $created->meta['values']['password']);
        $this->assertFalse(AuditLog::all()->contains(fn ($l) => str_contains(json_encode($l->meta), 'Maria@1234')));
    }
}
