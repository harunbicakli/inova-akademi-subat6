<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Storage;

class FileController extends Controller
{
    public function download($path)
    {
        if (!Storage::exists($path)) {
            abort(404);
        }

        return Storage::download($path);
    }
} 