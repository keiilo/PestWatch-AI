<?php

namespace App\Http\Controllers;

use App\Models\Pest;

class PestController extends Controller
{
    public function index()
    {
        return $this->ok(
            Pest::orderBy('name')->get(),
            'Pest list.'
        );
    }

    public function show(Pest $pest)
    {
        return $this->ok(
            $pest->load('recommendations'),
            'Pest details.'
        );
    }
}