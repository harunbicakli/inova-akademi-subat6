<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\File;
use Inertia\Inertia;

class HomeController extends Controller
{
    public function index()
    {
        $docsPath = base_path('docs');
        $tree = $this->buildFileTree($docsPath);

        return Inertia::render('Admin/Documentation/Index', [
            'tree' => $tree,
            'darkMode' => session('darkMode', false)
        ]);
    }

    private function buildFileTree($path, $relativePath = '')
    {
        $items = [];
        $files = File::files($path);
        $directories = File::directories($path);

        // Dosyaları ekle
        foreach ($files as $file) {
            if ($file->getExtension() === 'md') {
                $key = trim($relativePath . '/' . $file->getFilename(), '/');
                $items[] = [
                    'key' => $key,
                    'label' => $file->getFilename(),
                    'data' => File::get($file->getPathname()),
                    'icon' => 'pi pi-file',
                    'type' => 'file',
                    'leaf' => true
                ];
            }
        }

        // Klasörleri ekle
        foreach ($directories as $directory) {
            $dirName = basename($directory);
            $newRelativePath = $relativePath ? $relativePath . '/' . $dirName : $dirName;
            $key = trim($newRelativePath, '/');
            
            $children = $this->buildFileTree($directory, $newRelativePath);
            if (!empty($children)) {
                $items[] = [
                    'key' => $key,
                    'label' => $dirName,
                    'icon' => 'pi pi-folder',
                    'children' => $children,
                    'type' => 'folder',
                    'leaf' => false
                ];
            }
        }

        return $items;
    }

    public function show($path)
    {
        $filePath = base_path('docs/' . $path);
        
        if (!File::exists($filePath)) {
            abort(404);
        }

        $content = File::get($filePath);

        return response()->json([
            'success' => true,
            'data' => [
                'content' => $content
            ]
        ]);
    }
} 