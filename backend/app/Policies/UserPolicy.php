<?php

namespace App\Policies;

use App\Models\User;
use App\Support\Abilities;

class UserPolicy
{
    // Sariling mga scan lang.
    public function viewScans(User $user, User $target): bool
    {
        return $user->tokenCan(Abilities::SCANS_READ) && $user->id === $target->id;
    }
}