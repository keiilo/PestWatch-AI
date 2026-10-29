<?php

namespace App\Http\Filters;

class ScanFilter extends QueryFilter
{
    protected array $filters = [
        'severity',
        'plant_part',
        'variety',
        'pest',
        'type',
        'min_damage',
        'date_from',
        'date_to',
    ];

    // ?filter[severity]=moderate,high
    protected function severity(string $value): void
    {
        $this->builder->whereIn('severity', $this->values($value));
    }

    // ?filter[plant_part]=leaf,fruit
    protected function plantPart(string $value): void
    {
        $this->builder->whereIn('plant_part', $this->values($value));
    }

    // ?filter[variety]=mistisa
    protected function variety(string $value): void
    {
        $this->builder->whereIn('variety', $this->values($value));
    }

    // ?filter[pest]=aphids,leaf_spot
    protected function pest(string $value): void
    {
        $this->builder->whereHas('detections.pest', function ($q) use ($value) {
            $q->whereIn('name', $this->values($value));
        });
    }

    // ?filter[type]=pest (pest, disease, defect, healthy)
    protected function type(string $value): void
    {
        $this->builder->whereHas('detections.pest', function ($q) use ($value) {
            $q->whereIn('type', $this->values($value));
        });
    }

    // ?filter[min_damage]=20
    protected function minDamage(string $value): void
    {
        if (is_numeric($value)) {
            $this->builder->where('damage_percent', '>=', (float) $value);
        }
    }

    // ?filter[date_from]=2026-10-01
    protected function dateFrom(string $value): void
    {
        if (strtotime($value) !== false) {
            $this->builder->whereDate('scanned_at', '>=', $value);
        }
    }

    // ?filter[date_to]=2026-10-31
    protected function dateTo(string $value): void
    {
        if (strtotime($value) !== false) {
            $this->builder->whereDate('scanned_at', '<=', $value);
        }
    }
}