<?php

namespace App\Policies;

use App\Models\User;
use App\Support\Abilities;

/**
 * $user = ang naka-login na nagtatanong; $model/$target = ang user na tinitingnan o mina-manage.
 */
class UserPolicy
{
    // Sariling mga scan lang.
    public function viewScans(User $user, User $target): bool
    {
        return $user->tokenCan(Abilities::SCANS_READ) && $user->id === $target->id;
    }

    // Makita ang listahan ng lahat ng user? (managers lang)
    public function viewAny(User $user): bool
    {
        return $user->tokenCan(Abilities::USERS_READ);
    }

    // Makita ang isang user? (managers lang)
    public function view(User $user, User $model): bool
    {
        return $user->tokenCan(Abilities::USERS_READ);
    }

    // Gumawa ng bagong user?
    public function store(User $user): bool
    {
        return $user->tokenCan(Abilities::USERS_CREATE);
    }

    // Baguhin (PATCH) ang user na $model?
    public function update(User $user, User $model): bool
    {
        return $user->tokenCan(Abilities::USERS_UPDATE);
    }

    // Palitan nang buo (PUT) ang user na $model?
    public function replace(User $user, User $model): bool
    {
        return $user->tokenCan(Abilities::USERS_REPLACE);
    }

    // Burahin ang user na $model?
    public function delete(User $user, User $model): bool
    {
        return $user->tokenCan(Abilities::USERS_DELETE);
    }
}
