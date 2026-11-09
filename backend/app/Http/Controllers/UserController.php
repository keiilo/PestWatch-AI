<?php

namespace App\Http\Controllers;

use App\Http\Filters\UserFilter;
use App\Http\Requests\ReplaceUserRequest;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Support\Facades\Storage;

/**
 * Pag-manage ng mga user para sa managers: list, create, show, replace, update at delete.
 */
class UserController extends Controller
{
    /**
     * GET /users
     * Lahat ng user, kasama ang filters at sort mula sa URL.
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
     * POST /users
     * Gumawa ng user (kailangan ang users:create).
     */
    public function store(StoreUserRequest $request)
    {
        $this->authorize('store', User::class);

        // forceFill: tahasang listahan lang ng BaseUserRequest ang isine-save (kasama ang is_manager)
        $user = new User();
        $user->forceFill($request->mappedAttributes())->save();

        return $this->ok((new UserResource($user))->resolve(), 'User created.', 201);
    }

    /**
     * GET /users/{user}
     * Isang user. ?include=scans para isama ang mga scan niya.
     */
    public function show(User $user)
    {
        $this->authorize('view', $user);

        $user->loadCount('scans');
        $this->loadRelationships($user, ['scans' => 'scans']);

        return $this->ok((new UserResource($user))->resolve(), 'User details.');
    }

    /**
     * PATCH /users/{user}
     * Ang ipinadala lang na field ang babaguhin (kailangan ang users:update).
     */
    public function update(UpdateUserRequest $request, User $user)
    {
        $this->authorize('update', $user);

        $user->forceFill($request->mappedAttributes())->save();

        return $this->ok((new UserResource($user))->resolve(), 'User updated.');
    }

    /**
     * PUT /users/{user}
     * Papalitan nang buo ang user: required ang lahat ng field (kailangan ang users:replace).
     */
    public function replace(ReplaceUserRequest $request, User $user)
    {
        $this->authorize('replace', $user);

        $user->forceFill($request->mappedAttributes())->save();

        return $this->ok((new UserResource($user))->resolve(), 'User replaced.');
    }

    /**
     * DELETE /users/{user}
     * Buburahin ang user (kailangan ang users:delete).
     * Kusang nabubura ang scans at feedback (cascadeOnDelete), kaya ang mga file lang ang lilinisin dito.
     */
    public function destroy(User $user)
    {
        $this->authorize('delete', $user);

        $files = $user->scans()->pluck('image_path')
            ->push($user->avatar_path)
            ->filter()
            ->all();

        $user->delete();

        Storage::disk('public')->delete($files);

        return $this->ok([], 'User deleted.');
    }
}
