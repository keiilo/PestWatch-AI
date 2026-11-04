<?php

namespace App\Support;

final class Abilities
{
    public const SCANS_READ = 'scans:read';
    public const SCANS_CREATE = 'scans:create';
    public const SCANS_UPDATE = 'scans:update';
    public const SCANS_DELETE = 'scans:delete';
    public const FEEDBACK_CREATE = 'feedback:create';
    public const PROFILE_READ = 'profile:read';
    public const PROFILE_UPDATE = 'profile:update';
    public const ACCOUNT_DELETE = 'account:delete';

    /** @return list<string> */
    public static function all(): array
    {
        return [
            self::SCANS_READ,
            self::SCANS_CREATE,
            self::SCANS_UPDATE,
            self::SCANS_DELETE,
            self::FEEDBACK_CREATE,
            self::PROFILE_READ,
            self::PROFILE_UPDATE,
            self::ACCOUNT_DELETE,
        ];
    }

    /** Ang kailangan ng mobile app ng farmer. */
    public static function full(): array
    {
        return self::all();
    }

    /** Pagbasa lang: walang pagbabago sa kahit ano. */
    public static function readOnly(): array
    {
        return [self::SCANS_READ, self::PROFILE_READ];
    }
}