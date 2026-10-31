<?php

namespace App\Http\Filters;

class DetectionFilter extends QueryFilter
{
    protected array $filters = ['pest', 'type', 'min_confidence'];

    protected array $sortable = ['confidence'];

    protected array $defaultSort = ['-confidence'];

    // ?filter[pest]=aphids,leaf_spot
    protected function pest(string $value): void
    {
        $this->builder->whereHas('pest', function ($q) use ($value) {
            $q->whereIn('name', $this->values($value));
        });
    }

    // ?filter[type]=pest (pest, disease, defect, healthy)
    protected function type(string $value): void
    {
        $this->builder->whereHas('pest', function ($q) use ($value) {
            $q->whereIn('type', $this->values($value));
        });
    }

    // ?filter[min_confidence]=0.6 (o 60)
    protected function minConfidence(string $value): void
    {
        if (! is_numeric($value)) {
            return;
        }

        $number = (float) $value;
        if ($number > 1) {
            $number = $number / 100;
        }

        $this->builder->where('confidence', '>=', $number);
    }
}