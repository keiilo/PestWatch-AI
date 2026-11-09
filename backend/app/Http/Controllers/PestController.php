<?php

namespace App\Http\Controllers;

use App\Http\Filters\PestFilter;
use App\Http\Resources\PestResource;
use App\Models\Pest;

/**
 * @group Pests
 *
 * Listahan ng mga peste, sakit at depekto na kayang makita ng AI.
 */
class PestController extends Controller
{
    private const INCLUDES = ['recommendations' => 'recommendations'];

    /**
     * List pests
     *
     * @unauthenticated
     * @queryParam filter[type] string Pest, disease, defect o healthy. Kuwit para sa marami. Example: pest,disease
     * @queryParam filter[name] string Bahagi ng pangalan. Example: aph
     * @queryParam sort string name o type. Lagyan ng - para pababa. Example: name
     */
    public function index(PestFilter $filters)
    {
        $query = $this->loadRelationships(Pest::query(), self::INCLUDES)
            ->filter($filters);

        return $this->ok(
            PestResource::collection($query->get())->resolve(),
            'Pest list.'
        );
    }

    /**
     * Show pest
     *
     * @unauthenticated
     */
    public function show(Pest $pest)
    {
        $this->loadRelationships($pest, self::INCLUDES);

        return $this->ok(
            (new PestResource($pest))->resolve(),
            'Pest details.'
        );
    }
}