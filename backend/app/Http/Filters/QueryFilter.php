<?php

namespace App\Http\Filters;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

abstract class QueryFilter
{
    protected Builder $builder;

    /**
     * Mga pangalan ng filter na pinapayagan (snake_case).
     * Ang bawat isa ay may method na camelCase, hal. plant_part -> plantPart().
     */
    protected array $filters = [];

    /**
     * Mga pangalan na pwedeng i-sort. Kung may method na sortPangalan(),
     * iyon ang gagamitin (hal. sortSeverity()). Kung wala, orderBy ang pangalan.
     */
    protected array $sortable = [];

    /**
     * Gagamitin kung walang ?sort (o walang valid), hal. ['-scanned_at'].
     */
    protected array $defaultSort = [];

    public function __construct(protected Request $request)
    {
    }

    public function apply(Builder $builder): Builder
    {
        $this->builder = $builder;

        foreach ((array) $this->request->query('filter', []) as $key => $value) {
            if (! in_array($key, $this->filters, true)) {
                continue;
            }

            $value = is_array($value) ? implode(',', $value) : (string) $value;

            if ($value === '') {
                continue;
            }

            $this->{Str::camel($key)}($value);
        }

        $this->applySort();

        return $this->builder;
    }

    /**
     * Gawing array ang "a,b,c".
     */
    protected function values(string $value): array
    {
        return array_values(array_filter(
            array_map('trim', explode(',', $value)),
            fn ($v) => $v !== ''
        ));
    }

    private function applySort(): void
    {
        $requested = $this->request->query('sort');
        $applied = 0;

        if (is_string($requested) && $requested !== '') {
            foreach ($this->values($requested) as $sort) {
                if ($this->sortBy($sort)) {
                    $applied++;
                }
            }
        }

        if ($applied === 0) {
            foreach ($this->defaultSort as $sort) {
                $this->sortBy($sort);
            }
        }
    }

    private function sortBy(string $sort): bool
    {
        $direction = str_starts_with($sort, '-') ? 'desc' : 'asc';
        $attribute = ltrim($sort, '-');

        if (! in_array($attribute, $this->sortable, true)) {
            return false;
        }

        $method = 'sort' . Str::studly($attribute);

        if (method_exists($this, $method)) {
            $this->$method($direction);
        } else {
            $this->builder->orderBy($attribute, $direction);
        }

        return true;
    }
}