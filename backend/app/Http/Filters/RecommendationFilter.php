<?php

namespace App\Http\Filters;

class RecommendationFilter extends QueryFilter
{
    protected array $filters = ['severity'];

    protected array $sortable = ['severity'];

    protected array $defaultSort = ['severity'];

    // ?sort=severity (low, moderate, high)
    protected function sortSeverity(string $direction): void
    {
        $this->builder->orderByRaw("FIELD(severity, 'low', 'moderate', 'high') " . $direction);
    }

    // ?filter[severity]=moderate,high
    protected function severity(string $value): void
    {
        $this->builder->whereIn('severity', $this->values($value));
    }
}