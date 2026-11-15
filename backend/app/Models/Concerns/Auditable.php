<?php

namespace App\Models\Concerns;

use App\Support\Audit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

/**
 * Awtomatikong audit trail para sa bawat pagbabago ng record:
 *   <model>.created  -> ang mga value ng bagong record
 *   <model>.updated  -> bawat binagong field: [lumang value, bagong value]
 *   <model>.deleted  -> ang mga value bago binura
 *
 * Ang password, token at iba pang sensitibong field ay "***" lang ang nire-record.
 */
trait Auditable
{
    /** Hindi kailanman ire-record ang mismong value ng mga field na ito */
    protected static array $auditMasked = ['password', 'remember_token', 'token'];

    /** Hindi kailangang i-record (awtomatikong nagbabago) */
    protected static array $auditIgnored = ['created_at', 'updated_at'];

    public static function bootAuditable(): void
    {
        static::created(function (Model $model) {
            Audit::log(static::auditName($model) . '.created', $model, ['values' => static::auditValues($model->getAttributes())]);
        });

        static::updated(function (Model $model) {
            $changes = [];
            foreach (array_keys($model->getChanges()) as $field) {
                if (in_array($field, static::$auditIgnored, true)) {
                    continue;
                }
                $changes[$field] = in_array($field, static::$auditMasked, true)
                    ? ['***', '***']
                    : [$model->getOriginal($field), $model->getAttribute($field)];
            }
            if ($changes !== []) {
                Audit::log(static::auditName($model) . '.updated', $model, ['changes' => $changes]);
            }
        });

        static::deleted(function (Model $model) {
            Audit::log(static::auditName($model) . '.deleted', $model, ['values' => static::auditValues($model->getAttributes())]);
        });
    }

    // Scan -> scan, ScanFeedback -> scan_feedback
    protected static function auditName(Model $model): string
    {
        return Str::snake(class_basename($model));
    }

    protected static function auditValues(array $attributes): array
    {
        $values = [];
        foreach ($attributes as $field => $value) {
            if (in_array($field, static::$auditIgnored, true)) {
                continue;
            }
            $values[$field] = in_array($field, static::$auditMasked, true) ? '***' : $value;
        }

        return $values;
    }
}
