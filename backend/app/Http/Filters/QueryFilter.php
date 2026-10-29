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
}