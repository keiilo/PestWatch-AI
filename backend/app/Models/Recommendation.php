<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use App\Http\Filters\QueryFilter;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Recommendation extends Model
{
    use Auditable;

    protected $fillable = [
        'pest_id', 'severity', 'cultural_control',
        'physical_control', 'biological_control',
        'chemical_option', 'safety_notes',
    ];

    public function scopeFilter(Builder $builder, QueryFilter $filters): Builder
    {
        return $filters->apply($builder);
    }

    public function pest()
    {
        return $this->belongsTo(Pest::class);
    }
}