<?php

namespace App\Http\Filters;

class RecommendationFilter extends QueryFilter
{
    protected array $filters = ['severity'];

    // ?filter[severity]=moderate,high
    protected function severity(string $value): void
    {
        $this->builder->whereIn('severity', $this->values($value));
    }
}