<?php

namespace App\Http\Controllers;

use App\Traits\ApiResponses;
use Illuminate\Http\Request;

abstract class Controller
{
    use ApiResponses;

    /**
     * Kunin ang listahan ng ?include=a,b,c mula sa request.
     * Kung walang ?include, gagamitin ang $default.
     */
    protected function includes(Request $request, string $default = ''): array
    {
        $raw = $request->query('include', $default);

        return array_values(array_filter(array_map('trim', explode(',', (string) $raw))));
    }
}