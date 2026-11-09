<?php

namespace App\Http\Controllers;

use App\Http\Filters\RecommendationFilter;
use App\Http\Resources\RecommendationResource;
use App\Models\Pest;

/**
 * @group Pests
 */
class PestRecommendationController extends Controller
{
    /**
     * List recommendations of a pest
     *
     * IPM recommendations para sa isang peste.
     *
     * @unauthenticated
     * @queryParam filter[severity] string low, moderate o high. Example: moderate,high
     * @queryParam sort string severity. Example: -severity
     */
    public function index(Pest $pest, RecommendationFilter $filters)
    {
        $recommendations = $pest->recommendations()
            ->filter($filters)
            ->get();

        return $this->ok(
            RecommendationResource::collection($recommendations)->resolve(),
            'Pest recommendations.'
        );
    }
}