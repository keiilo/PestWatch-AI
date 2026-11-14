<?php

namespace App\Http\Controllers;

use App\Support\Audit;
use App\Models\User;
use App\Notifications\AppNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Illuminate\Support\Facades\Mail;

/**
 * @group Authentication
 */
class PasswordResetController extends Controller
{
    // Gaano katagal valid ang code
    private const EXPIRES_MINUTES = 15;

    // Ilang maling subok bago burahin ang code
    private const MAX_ATTEMPTS = 5;

    /**
     * Forgot password: send a reset code
     *
     * Nagpapadala ng 6-digit na code sa email. Pareho ang sagot kahit hindi naka-register ang email,
     * para hindi malaman ng iba kung sino ang may account.
     *
     * @unauthenticated
     */
    public function sendCode(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
        ]);

        $email = strtolower(trim($data['email']));
        $user = User::whereRaw('LOWER(email) = ?', [$email])->first();

        if ($user) {
            Audit::log('auth.password_reset_requested', $user, [], $user);
            $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

            // Hash ang naka-save, hindi ang mismong code
            DB::table('password_reset_tokens')->updateOrInsert(
                ['email' => $email],
                ['token' => Hash::make($code), 'created_at' => now()]
            );
            Cache::forget($this->attemptsKey($email));

            Mail::raw(
                "Kumusta, {$user->name}!\n\n"
                . "Ang iyong PestWatch AI password reset code ay: {$code}\n\n"
                . 'Mag-e-expire ito sa ' . self::EXPIRES_MINUTES . " minuto. Huwag itong ibigay kahit kanino.\n"
                . "Kung hindi ikaw ang humiling nito, balewalain ang email na ito.\n\n"
                . "Your PestWatch AI password reset code is: {$code} (valid for " . self::EXPIRES_MINUTES . ' minutes).',
                function ($message) use ($email) {
                    $message->to($email)->subject('PestWatch AI password reset code');
                }
            );
        }

        return $this->ok([], 'If the email is registered, a reset code was sent.');
    }

    /**
     * Reset password with the code
     *
     * Papalitan ang password kung tama at hindi pa expired ang code.
     *
     * @unauthenticated
     */
    public function reset(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'code' => ['required', 'digits:6'],
            'password' => ['required', 'string', 'confirmed', Password::min(8)->mixedCase()->numbers()->symbols()],
        ]);

        $email = strtolower(trim($data['email']));
        $record = DB::table('password_reset_tokens')->where('email', $email)->first();
        $user = User::whereRaw('LOWER(email) = ?', [$email])->first();

        $expired = $record && now()->diffInMinutes($record->created_at, true) > self::EXPIRES_MINUTES;

        if (! $record || ! $user || $expired) {
            DB::table('password_reset_tokens')->where('email', $email)->delete();

            return $this->error('Invalid or expired code. Please request a new one.', 422, 'code');
        }

        if (! Hash::check($data['code'], $record->token)) {
            $attempts = Cache::increment($this->attemptsKey($email));

            if ($attempts >= self::MAX_ATTEMPTS) {
                DB::table('password_reset_tokens')->where('email', $email)->delete();
                Cache::forget($this->attemptsKey($email));

                return $this->error('Too many wrong codes. Please request a new one.', 422, 'code');
            }

            return $this->error('The code is incorrect.', 422, 'code');
        }

        $user->update(['password' => $data['password']]); // hashed cast ng model
        DB::table('password_reset_tokens')->where('email', $email)->delete();
        Cache::forget($this->attemptsKey($email));

        $user->notify(new AppNotification('password_changed'));
        Audit::log('auth.password_reset', $user, [], $user);

        return $this->ok([], 'Password updated. You can now log in.');
    }

    private function attemptsKey(string $email): string
    {
        return 'password-reset-attempts:' . sha1($email);
    }
}
