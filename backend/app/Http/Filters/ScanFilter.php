<?php

namespace App\Http\Filters;

use Illuminate\Database\Eloquent\Builder;

class ScanFilter extends QueryFilter
{
    protected array $filters = [
        'severity',
        'plant_part',
        'variety',
        'pest',
        'type',
        'search',
        'min_damage',
        'date_from',
        'date_to',
        'archived',
    ];

    // Kung may ?filter[archived] sa request. Kapag wala, nakatago ang mga naka-archive.
    private bool $archivedFilterUsed = false;

    public function apply(Builder $builder): Builder
    {
        $this->archivedFilterUsed = false;
        $builder = parent::apply($builder);

        if (! $this->archivedFilterUsed) {
            $builder->whereNull('archived_at');
        }

        return $builder;
    }

    // ?filter[archived]=true (naka-archive lang), false (hindi naka-archive), o all (lahat)
    protected function archived(string $value): void
    {
        $this->archivedFilterUsed = true;

        if ($value === 'all') {
            return;
        }

        $flag = filter_var($value, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);

        if ($flag === true) {
            $this->builder->whereNotNull('archived_at');
        } else {
            $this->builder->whereNull('archived_at');
        }
    }

    protected array $sortable = ['scanned_at', 'damage_percent', 'severity', 'created_at'];

    protected array $defaultSort = ['-scanned_at'];

    // ?sort=severity (low, moderate, high ang pagkakasunod, hindi alphabetical)
    protected function sortSeverity(string $direction): void
    {
        $this->builder->orderByRaw("FIELD(severity, 'none', 'low', 'moderate', 'high') " . $direction);
    }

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

    // ?filter[search]=aphid (bahagi lang ng pangalan ng peste)
    protected function search(string $value): void
    {
        $this->builder->whereHas('detections.pest', function ($q) use ($value) {
            $q->where(function ($q) use ($value) {
                $q->where('name', 'like', '%' . $value . '%')
                    ->orWhere('local_name', 'like', '%' . $value . '%');
            });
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