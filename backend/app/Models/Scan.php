<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use App\Http\Filters\QueryFilter;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Scan extends Model
{
    use Auditable;

    protected $fillable = [
        'user_id',
        'image_path',
        'marked_image_path',
        'plant_part',
        'variety',
        'severity',
        'damage_percent',
        'location',
        'scanned_at',
        'recommendations_saved_at',
        'archived_at',
    ];

    // Burahin isa-isa ang detections at feedback (hindi lang cascade ng database)
    // para may sariling record sa audit trail ang bawat nabura
    protected static function booted(): void
    {
        static::deleting(function (Scan $scan) {
            $scan->detections()->get()->each->delete();
            $scan->feedback()->get()->each->delete();
        });
    }

    protected function casts(): array
    {
        return [
            'scanned_at' => 'datetime',
            'recommendations_saved_at' => 'datetime',
            'archived_at' => 'datetime',
            'damage_percent' => 'float',
        ];
    }

    public function scopeFilter(Builder $builder, QueryFilter $filters): Builder
    {
        return $filters->apply($builder);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function detections()
    {
        return $this->hasMany(Detection::class);
    }

    public function feedback()
    {
        return $this->hasMany(ScanFeedback::class);
    }
}