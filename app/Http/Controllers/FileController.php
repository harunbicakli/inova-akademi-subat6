<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Storage;

class FileController extends Controller
{
    public function download($path)
    {
        // Önce public diskinde kontrol et
        if (Storage::exists($path)) {
            return Storage::download($path);
        }

        // Public'te yoksa private diskinde kontrol et
        if (Storage::disk('private')->exists($path)) {
            return Storage::disk('private')->download($path);
        }

        abort(404);
    }
} 