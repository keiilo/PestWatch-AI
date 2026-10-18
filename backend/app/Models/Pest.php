<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Pest extends Model
{
    protected $fillable = [
        'name', 'local_name', 'type', 'description', 'symptoms', 'image_path',
    ];

    public function recommendations()
    {
        return $this->hasMany(Recommendation::class);
    }

    public function detections()
    {
        return $this->hasMany(Detection::class);
    }
}