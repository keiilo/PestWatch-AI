<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;

class ScanFeedback extends Model
{
    use Auditable;

    protected $table = 'scan_feedback';

    protected $fillable = [
        'scan_id',
        'user_id',
        'suggested_pest_id',
        'type',
        'comment',
    ];

    public function scan()
    {
        return $this->belongsTo(Scan::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function suggestedPest()
    {
        return $this->belongsTo(Pest::class, 'suggested_pest_id');
    }
}