<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Recommendation extends Model
{
    protected $fillable = [
        'pest_id', 'severity', 'cultural_control',
        'biological_control', 'chemical_option', 'safety_notes',
    ];

    public function pest()
    {
        return $this->belongsTo(Pest::class);
    }
}