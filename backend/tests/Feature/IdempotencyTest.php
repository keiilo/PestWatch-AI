<?php

namespace Tests\Feature;

use App\Models\Scan;
use App\Models\ScanFeedback;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Facade;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Idempotency-Key: hindi nadodoble ang POST kapag inulit gamit ang parehong key.
 */
class IdempotencyTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private array $auth;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
        config(['services.ai.mock' => true]);

        $this->user = User::factory()->create(['password' => 'Juan@1234']);
        $token = $this->postJson('/api/v1/login', ['email' => $this->user->email, 'password' => 'Juan@1234'])
            ->assertOk()->json('data.token');
        $this->app['auth']->forgetGuards();
        foreach (['tymon.jwt', 'tymon.jwt.auth', 'tymon.jwt.parser'] as $abstract) {
            $this->app->forgetInstance($abstract);
            Facade::clearResolvedInstance($abstract);
        }
        $this->auth = ['Authorization' => "Bearer {$token}"];
    }

    private function upload(?string $key, UploadedFile $image)
    {
        $headers = $this->auth + ($key ? ['Idempotency-Key' => $key] : []);

        return $this->withHeaders($headers)->post('/api/v1/scans', ['image' => $image], ['Accept' => 'application/json']);
    }

    public function test_same_key_creates_only_one_scan(): void
    {
        $image = UploadedFile::fake()->image('leaf.jpg', 400, 400);

        $first = $this->upload('scan-abc-12345', $image)->assertCreated();
        $second = $this->upload('scan-abc-12345', $image)->assertCreated();

        $this->assertSame(1, Scan::count());
        $this->assertSame($first->json('data.id'), $second->json('data.id'));
        $second->assertHeader('Idempotent-Replayed', 'true');
    }

    public function test_without_key_each_request_creates_a_scan(): void
    {
        $image = UploadedFile::fake()->image('leaf.jpg', 400, 400);

        $this->upload(null, $image)->assertCreated();
        $this->upload(null, $image)->assertCreated();

        $this->assertSame(2, Scan::count());
    }

    public function test_same_key_with_different_body_is_rejected(): void
    {
        $scan = Scan::create(['user_id' => $this->user->id, 'image_path' => 'scans/x.jpg']);
        $url = "/api/v1/scans/{$scan->id}/feedback";
        $headers = $this->auth + ['Idempotency-Key' => 'feedback-key-1'];

        $this->withHeaders($headers)->postJson($url, ['type' => 'other', 'comment' => 'A'])->assertCreated();
        $this->withHeaders($headers)->postJson($url, ['type' => 'other', 'comment' => 'B'])->assertStatus(422);

        $this->assertSame(1, ScanFeedback::count());
    }

    public function test_invalid_key_is_rejected(): void
    {
        $this->withHeaders($this->auth + ['Idempotency-Key' => 'bad key!'])
            ->postJson('/api/v1/logout')
            ->assertStatus(400);
    }
}
