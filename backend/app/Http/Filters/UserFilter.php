<?php

namespace App\Http\Filters;

class UserFilter extends QueryFilter
{
    protected array $filters = ['search', 'is_manager', 'barangay'];

    protected array $sortable = ['name', 'email', 'created_at'];

    protected array $defaultSort = ['name'];

    // ?filter[search]=juan (bahagi ng pangalan o email)
    protected function search(string $value): void
    {
        $this->builder->where(function ($q) use ($value) {
            $q->where('name', 'like', '%' . $value . '%')
                ->orWhere('email', 'like', '%' . $value . '%');
        });
    }

    // ?filter[is_manager]=true
    protected function isManager(string $value): void
    {
        $flag = filter_var($value, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);

        if ($flag !== null) {
            $this->builder->where('is_manager', $flag);
        }
    }

    // ?filter[barangay]=Poblacion,Malabo
    protected function barangay(string $value): void
    {
        $this->builder->whereIn('barangay', $this->values($value));
    }
}
