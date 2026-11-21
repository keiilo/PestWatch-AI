<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'ai' => [
        'url' => env('AI_SERVICE_URL', 'http://127.0.0.1:8001'),
        'mock' => env('AI_MOCK', false),
    ],

    // Continue with Google: Web client ID(s) ng Google OAuth (comma-separated). Kapag blangko: naka-off.
    'google' => [
        'client_ids' => env('GOOGLE_CLIENT_IDS', ''),
        'tokeninfo_url' => env('GOOGLE_TOKENINFO_URL', 'https://oauth2.googleapis.com/tokeninfo'),
    ],

    // Push notifications sa pamamagitan ng Expo (kailangan ng internet ang server)
    'expo' => [
        'push_enabled' => env('EXPO_PUSH_ENABLED', true),
        'push_url' => env('EXPO_PUSH_URL', 'https://exp.host/--/api/v2/push/send'),
    ],

    // Unang manager account na gagawin ng ManagerSeeder (sa server: itakda sa .env, matibay na password)
    'manager' => [
        'email' => env('MANAGER_EMAIL', 'manager@manager.com'),
        'password' => env('MANAGER_PASSWORD'),
    ],

];