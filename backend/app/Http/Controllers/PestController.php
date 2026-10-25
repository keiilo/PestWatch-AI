<?php

namespace App\Http\Controllers;

use App\Http\Resources\PestResource;
use App\Models\Pest;
use Illuminate\Http\Request;

class PestController extends Controller
{
    public function index(Request $request)
    {
        $query = Pest::orderBy('name');

        if (in_array('recommendations', $this->includes($request))) {
            $query->with('recommendations');
        }

        return $this->ok(
            PestResource::collection($query->get())->resolve(),
            'Pest list.'
        );
    }

    public function show(Request $request, Pest $pest)
    {
        if (in_array('recommendations', $this->includes($request))) {
            $pest->load('recommendations');
        }

        return $this->ok(
            (new PestResource($pest))->resolve(),
            'Pest details.'
        );
    }
}