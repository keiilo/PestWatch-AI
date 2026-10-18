<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Detection extends Model
{
    protected $fillable = [
        'scan_id', 'pest_id', 'confidence',
        'bbox_x', 'bbox_y', 'bbox_w', 'bbox_h',
    ];

    public function scan()
    {
        return $this->belongsTo(Scan::class);
    }

    public function pest()
    {
        return $this->belongsTo(Pest::class);
    }
}