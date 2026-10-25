<?php

namespace App\Http\Controllers;

use App\Http\Resources\PestResource;
use App\Models\Pest;

class PestController extends Controller
{
    public function index()
    {
        return $this->ok(
            PestResource::collection(Pest::orderBy('name')->get())->resolve(),
            'Pest list.'
        );
    }

    public function show(Pest $pest)
    {
        return $this->ok(
            (new PestResource($pest->load('recommendations')))->resolve(),
            'Pest details.'
        );
    }
}