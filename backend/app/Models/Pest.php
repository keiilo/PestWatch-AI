<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use App\Http\Filters\QueryFilter;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Pest extends Model
{
    use Auditable;

    protected $fillable = [
        'name', 'local_name', 'type', 'description', 'symptoms', 'image_path',
    ];

    public function scopeFilter(Builder $builder, QueryFilter $filters): Builder
    {
        return $filters->apply($builder);
    }

    public function recommendations()
    {
        return $this->hasMany(Recommendation::class);
    }

    public function detections()
    {
        return $this->hasMany(Detection::class);
    }
}