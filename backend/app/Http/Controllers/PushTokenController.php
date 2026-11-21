<?php

namespace App\Http\Controllers;

use App\Models\PushToken;
use App\Support\PestText;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * @group Notifications
 *
 * Pag-register ng phone para sa push notifications (kahit nakasara ang app).
 */
class PushTokenController extends Controller
{
    /**
     * Register a push token
     *
     * Ise-save ang Expo push token ng phone at ang wika ng app. Kapag naka-register na ang token
     * (hal. ibang user ang huling gumamit ng phone), ililipat ito sa kasalukuyang user.
     *
     * @bodyParam token string required Expo push token ng phone. Example: ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]
     * @bodyParam locale string Wika ng app (en, fil, ceb, ilo, hil, bcl, war, pam, pag). Example: fil
     * @bodyParam platform string ios o android. Example: ios
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'token' => ['required', 'string', 'max:255', 'regex:/^(ExponentPushToken|ExpoPushToken)\[[^\]]+\]$/'],
            'locale' => ['nullable', Rule::in(PestText::LOCALES)],
            'platform' => ['nullable', Rule::in(['ios', 'android'])],
        ]);

        PushToken::updateOrCreate(
            ['token' => $data['token']],
            [
                'user_id' => $request->user()->id,
                'locale' => $data['locale'] ?? PestText::BASE,
                'platform' => $data['platform'] ?? null,
            ]
        );

        return $this->ok([], 'Push token saved.');
    }

    /**
     * Remove a push token
     *
     * Tinatawag sa logout, para hindi na makatanggap ng push ang phone na ito.
     *
     * @bodyParam token string required Expo push token ng phone. Example: ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]
     */
    public function destroy(Request $request)
    {
        $data = $request->validate(['token' => ['required', 'string', 'max:255']]);

        PushToken::where('user_id', $request->user()->id)
            ->where('token', $data['token'])
            ->get()
            ->each->delete();

        return $this->ok([], 'Push token removed.');
    }
}
