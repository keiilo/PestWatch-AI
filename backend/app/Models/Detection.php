<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use App\Http\Filters\QueryFilter;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Detection extends Model
{
    use Auditable;

    protected $fillable = [
        'scan_id', 'pest_id', 'confidence',
        'bbox_x', 'bbox_y', 'bbox_w', 'bbox_h',
    ];

    public function scopeFilter(Builder $builder, QueryFilter $filters): Builder
    {
        return $filters->apply($builder);
    }

    public function scan()
    {
        return $this->belongsTo(Scan::class);
    }

    public function pest()
    {
        return $this->belongsTo(Pest::class);
    }
}