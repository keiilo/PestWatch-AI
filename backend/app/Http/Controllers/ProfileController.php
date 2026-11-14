<?php

namespace App\Http\Controllers;

use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

/**
 * @group Profile
 *
 * Pag-update ng sariling profile.
 */
class ProfileController extends Controller
{
    /**
     * Update profile
     *
     * Puwedeng multipart/form-data para sa avatar (kailangan ang profile:update).
     */
    public function update(Request $request)
    {
        $user = $request->user();

        $data = $request->validate([
            'name'     => 'sometimes|required|string|max:255',
            'barangay' => 'nullable|string|max:255',
            'phone'    => 'nullable|string|max:20',
            'avatar'   => 'nullable|image|mimes:jpg,jpeg,png|max:5120',
        ]);

        if ($request->hasFile('avatar')) {
            if ($user->avatar_path) {
                Storage::disk('public')->delete($user->avatar_path);
            }
            $data['avatar_path'] = $request->file('avatar')->store('avatars', 'public');
        }

        unset($data['avatar']);

        $user->update($data);
        Audit::log('profile.updated', $user, ['fields' => array_keys($data)]);

        return $this->ok($user->fresh(), 'Profile updated.');
    }
}