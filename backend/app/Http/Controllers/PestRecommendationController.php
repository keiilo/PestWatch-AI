<?php

namespace App\Http\Controllers;

use App\Http\Filters\RecommendationFilter;
use App\Http\Resources\RecommendationResource;
use App\Models\Pest;

class PestRecommendationController extends Controller
{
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