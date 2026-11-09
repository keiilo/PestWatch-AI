<?php

namespace App\Support;

use App\Models\User;

final class Abilities
{
    public const SCANS_READ = 'scans:read';
    public const SCANS_CREATE = 'scans:create';
    public const SCANS_UPDATE = 'scans:update';
    public const SCANS_DELETE = 'scans:delete';
    public const FEEDBACK_CREATE = 'feedback:create';
    public const PROFILE_READ = 'profile:read';
    public const PROFILE_UPDATE = 'profile:update';

    // Pag-manage ng mga user (managers lang)
    public const USERS_READ = 'users:read';
    public const USERS_CREATE = 'users:create';
    public const USERS_UPDATE = 'users:update';
    public const USERS_REPLACE = 'users:replace';
    public const USERS_DELETE = 'users:delete';

    /**
     * Principle of least privilege: deny by default.
     * Walang ability ang token hangga't hindi tahasang ibinibigay dito.
     *
     * @return list<string>
     */
    public static function forUser(User $user, bool $readOnly = false): array
    {
        // Read-only na token: pagbasa lang, kahit manager pa ang user.
        if ($readOnly) {
            return self::readOnly();
        }

        $abilities = self::farmer();

        // Ang manager abilities ay para lang sa user na tahasang manager (true, hindi null/0).
        if ($user->is_manager === true) {
            $abilities = array_merge($abilities, self::manager());
        }

        return $abilities;
    }

    /** Ang kailangan ng mobile app ng farmer, at wala nang iba. */
    public static function farmer(): array
    {
        return [
            self::SCANS_READ,
            self::SCANS_CREATE,
            self::SCANS_UPDATE,
            self::SCANS_DELETE,
            self::FEEDBACK_CREATE,
            self::PROFILE_READ,
            self::PROFILE_UPDATE,
        ];
    }

    /** Dagdag na abilities para sa pag-manage ng mga user. */
    public static function manager(): array
    {
        return [
            self::USERS_READ,
            self::USERS_CREATE,
            self::USERS_UPDATE,
            self::USERS_REPLACE,
            self::USERS_DELETE,
        ];
    }

    /** Pagbasa lang: walang pagbabago sa kahit ano. */
    public static function readOnly(): array
    {
        return [self::SCANS_READ, self::PROFILE_READ];
    }
}
