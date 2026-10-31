<?php

namespace App\Http\Filters;

class PestFilter extends QueryFilter
{
    protected array $filters = ['type', 'name'];

    protected array $sortable = ['name', 'type'];

    protected array $defaultSort = ['name'];

    // ?filter[type]=pest,disease
    protected function type(string $value): void
    {
        $this->builder->whereIn('type', $this->values($value));
    }

    // ?filter[name]=aph (hahanapin kahit bahagi lang ng pangalan)
    protected function name(string $value): void
    {
        $this->builder->where(function ($q) use ($value) {
            $q->where('name', 'like', '%' . $value . '%')
                ->orWhere('local_name', 'like', '%' . $value . '%');
        });
    }
}