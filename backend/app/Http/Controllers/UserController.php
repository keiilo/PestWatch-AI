<?php

namespace App\Http\Controllers;

use App\Support\Audit;
use App\Http\Filters\UserFilter;
use App\Http\Requests\ReplaceUserRequest;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Support\Facades\Storage;

/**
 * @group Users
 *
 * Pag-manage ng mga user. Para lang sa managers (users:* abilities).
 */
class UserController extends Controller
{
    /**
     * List users
     *
     * Lahat ng user, kasama ang filters at sort mula sa URL (kailangan ang users:read).
     *
     * @queryParam filter[search] string Bahagi ng pangalan o email. Example: juan
     * @queryParam filter[is_manager] boolean true o false. Example: false
     * @queryParam filter[barangay] string Barangay. Kuwit para sa marami. Example: Poblacion
     * @queryParam sort string name, email o created_at. Lagyan ng - para pababa. Example: name
     * @queryParam page integer Page number. Example: 1
     */
    public function index(UserFilter $filters)
    {
        $this->authorize('viewAny', User::class);

        $users = User::query()
            ->withCount('scans')
            ->filter($filters)
            ->paginate(20);

        return $this->ok([
            'items'      => UserResource::collection($users->items())->resolve(),
            'pagination' => [
                'current_page' => $users->currentPage(),
                'last_page'    => $users->lastPage(),
                'per_page'     => $users->perPage(),
                'total'        => $users->total(),
            ],
        ], 'Users.');
    }

    /**
     * Create a user
     *
     * Kailangan ang users:create.
     */
    public function store(StoreUserRequest $request)
    {
        $this->authorize('store', User::class);

        // forceFill: tahasang listahan lang ng BaseUserRequest ang isine-save (kasama ang is_manager)
        $user = new User();
        $user->forceFill($request->mappedAttributes())->save();
        Audit::log('user.created', $user, ['email' => $user->email, 'is_manager' => (bool) $user->is_manager]);

        return $this->ok((new UserResource($user))->resolve(), 'User created.', 201);
    }

    /**
     * Show a user
     *
     * Isang user. ?include=scans para isama ang mga scan niya (kailangan ang users:read).
     *
     * @queryParam include string scans. Example: scans
     */
    public function show(User $user)
    {
        $this->authorize('view', $user);

        $user->loadCount('scans');
        $this->loadRelationships($user, ['scans' => 'scans']);

        return $this->ok((new UserResource($user))->resolve(), 'User details.');
    }

    /**
     * Update a user
     *
     * PATCH: ang ipinadala lang na field ang babaguhin (kailangan ang users:update).
     */
    public function update(UpdateUserRequest $request, User $user)
    {
        $this->authorize('update', $user);

        $user->forceFill($request->mappedAttributes())->save();
        Audit::log('user.updated', $user, ['fields' => array_keys($request->mappedAttributes())]);

        return $this->ok((new UserResource($user))->resolve(), 'User updated.');
    }

    /**
     * Replace a user
     *
     * PUT: papalitan nang buo ang user, required ang lahat ng field (kailangan ang users:replace).
     */
    public function replace(ReplaceUserRequest $request, User $user)
    {
        $this->authorize('replace', $user);

        $user->forceFill($request->mappedAttributes())->save();
        Audit::log('user.replaced', $user, ['fields' => array_keys($request->mappedAttributes())]);

        return $this->ok((new UserResource($user))->resolve(), 'User replaced.');
    }

    /**
     * Delete a user
     *
     * Kasama ang kanyang scans, feedback at mga file (kailangan ang users:delete).
     * Kusang nabubura ang scans at feedback (cascadeOnDelete), kaya ang mga file lang ang lilinisin dito.
     */
    public function destroy(User $user)
    {
        $this->authorize('delete', $user);

        $files = $user->scans()->pluck('image_path')
            ->merge($user->scans()->pluck('marked_image_path'))
            ->push($user->avatar_path)
            ->filter()
            ->all();

        Audit::log('user.deleted', $user, ['email' => $user->email]);
        $user->delete();

        Storage::disk('public')->delete($files);

        return $this->ok([], 'User deleted.');
    }
}
