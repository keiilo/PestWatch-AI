<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\Relation;

trait CanLoadRelationships
{
    /**
     * Kunin ang mga pangalan sa ?include=a,b,c.
     * Kung walang ?include, gagamitin ang $default.
     */
    protected function requestedIncludes(array $default = []): array
    {
        $raw = request()->query('include');

        if ($raw === null) {
            return $default;
        }

        return array_values(array_filter(array_map('trim', explode(',', (string) $raw))));
    }

    /**
     * Mag-load lang ng mga relasyon na hiningi AT nasa listahan ng $allowed.
     * Ang $allowed ay ['pangalan sa ?include' => 'relasyon sa model'].
     */
    protected function loadRelationships(
        Model|Builder|Relation $for,
        array $allowed,
        array $default = []
    ): Model|Builder|Relation {
        foreach ($this->requestedIncludes($default) as $name) {
            if (! array_key_exists($name, $allowed)) {
                continue;
            }

            if ($for instanceof Model) {
                $for->load($allowed[$name]);
            } else {
                $for->with($allowed[$name]);
            }
        }

        return $for;
    }
}