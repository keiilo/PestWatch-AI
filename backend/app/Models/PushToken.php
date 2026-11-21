<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;

/**
 * Expo push token ng isang phone (para sa push notification kahit nakasara ang app).
 * Naka-mask ang `token` sa audit trail.
 */
class PushToken extends Model
{
    use Auditable;

    protected $fillable = ['user_id', 'token', 'locale', 'platform'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
