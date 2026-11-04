<?php

namespace App\Http\Controllers;

use App\Traits\ApiResponses;
use App\Traits\CanLoadRelationships;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

abstract class Controller
{
    use ApiResponses, AuthorizesRequests, CanLoadRelationships;
}