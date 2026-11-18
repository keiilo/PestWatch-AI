<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Http\Filters\QueryFilter;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use PHPOpenSourceSaver\JWTAuth\Contracts\JWTSubject;

// Hindi kasama ang is_manager: hindi ito mababago ng mass assignment (deny by default).
// Sa UserController at ManagerSeeder lang ito tahasang sine-set.
#[Fillable(['name', 'email', 'password', 'barangay', 'phone', 'avatar_path'])]
#[Hidden(['password', 'remember_token', 'avatar_path'])]
class User extends Authenticatable implements JWTSubject
{
    /** @use HasFactory<UserFactory> */
    use Auditable, HasFactory, Notifiable;

    protected $appends = ['avatar_url'];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_manager' => 'boolean',
        ];
    }

    protected function avatarUrl(): Attribute
    {
        return Attribute::get(
            fn () => $this->avatar_path ? asset('storage/' . $this->avatar_path) : null
        );
    }

    public function scans()
    {
        return $this->hasMany(Scan::class);
    }

    // Burahin isa-isa ang scans at feedback ng user para nasa audit trail ang bawat isa
    protected static function booted(): void
    {
        static::deleting(function (User $user) {
            $user->scans()->get()->each->delete();
            ScanFeedback::where('user_id', $user->id)->get()->each->delete();
        });
    }

    public function scopeFilter(Builder $builder, QueryFilter $filters): Builder
    {
        return $filters->apply($builder);
    }

    /**
     * Kung ang token na ginagamit ngayon ay may ganitong ability.
     * Kapag walang abilities sa token (lumang token), walang pahintulot (default deny).
     */
    public function tokenCan(string $ability): bool
    {
        try {
            $abilities = auth('api')->payload()->get('abilities');
        } catch (\Throwable) {
            return false;
        }

        return is_array($abilities) && in_array($ability, $abilities, true);
    }

    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims(): array
    {
        return [];
    }
}