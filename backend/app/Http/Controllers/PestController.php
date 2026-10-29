<?php

namespace App\Http\Controllers;

use App\Http\Filters\PestFilter;
use App\Http\Resources\PestResource;
use App\Models\Pest;

class PestController extends Controller
{
    private const INCLUDES = ['recommendations' => 'recommendations'];

    public function index(PestFilter $filters)
    {
        $query = $this->loadRelationships(Pest::query(), self::INCLUDES)
            ->filter($filters)
            ->orderBy('name');

        return $this->ok(
            PestResource::collection($query->get())->resolve(),
            'Pest list.'
        );
    }

    public function show(Pest $pest)
    {
        $this->loadRelationships($pest, self::INCLUDES);

        return $this->ok(
            (new PestResource($pest))->resolve(),
            'Pest details.'
        );
    }
}