<?php

namespace App\Policies;

use App\Models\Scan;
use App\Models\User;
use App\Support\Abilities;

class ScanPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->tokenCan(Abilities::SCANS_READ);
    }

    public function view(User $user, Scan $scan): bool
    {
        return $user->tokenCan(Abilities::SCANS_READ) && $user->id === $scan->user_id;
    }

    public function create(User $user): bool
    {
        return $user->tokenCan(Abilities::SCANS_CREATE);
    }

    public function replace(User $user, Scan $scan): bool
    {
        return $user->tokenCan(Abilities::SCANS_UPDATE) && $user->id === $scan->user_id;
    }

    public function update(User $user, Scan $scan): bool
    {
        return $user->tokenCan(Abilities::SCANS_UPDATE) && $user->id === $scan->user_id;
    }

    public function delete(User $user, Scan $scan): bool
    {
        return $user->tokenCan(Abilities::SCANS_DELETE) && $user->id === $scan->user_id;
    }
}