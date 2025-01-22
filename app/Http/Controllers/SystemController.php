<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Inertia\Inertia;

class SystemController extends Controller
{
    public function logs()
    {
        function getLogs()
        {
            $logPath = storage_path('logs/laravel.log');
        $logs = [];

        if (File::exists($logPath)) {
            $content = File::get($logPath);
            $pattern = '/\[(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})\] (\w+)\.(\w+): (.*?)(?=\[\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\]|$)/s';
            
            preg_match_all($pattern, $content, $matches, PREG_SET_ORDER);
            
            foreach ($matches as $match) {
                $logs[] = [
                    'timestamp' => $match[1],
                    'level' => $match[3],
                    'environment' => $match[2],
                    'message' => trim($match[4])
                ];
            }
        }
        return array_reverse($logs);
    }

        return Inertia::render('System/Logs', [
            'logs' => Inertia::lazy(fn () => getLogs())
        ]);
    }
}
