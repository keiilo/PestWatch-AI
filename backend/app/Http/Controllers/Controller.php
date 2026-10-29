<?php

namespace App\Http\Controllers;

use App\Traits\ApiResponses;
use App\Traits\CanLoadRelationships;

abstract class Controller
{
    use ApiResponses, CanLoadRelationships;
}