<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class NotificationController extends Controller
{

    public function index()
    {
        try {
            $notifications = Auth::user()->notifications()
                ->latest()
                ->take(10)
                ->get();

            return response()->json($notifications);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Bildirimler alınamadı',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    public function markAsRead(Request $request)
    {
        try {
            if ($request->has('id')) {
                Auth::user()->notifications()
                    ->where('id', $request->id)
                    ->update(['read' => true]);
            } else {
                Auth::user()->notifications()
                    ->update(['read' => true]);
            }

            return response()->json(['success' => true]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'İşlem başarısız',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    public function destroy($id)
    {
        try {
            $notification = Auth::user()->notifications()->findOrFail($id);
            $notification->delete();

            return response()->json([
                'success' => true,
                'message' => 'Bildirim başarıyla silindi'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Bildirim silinirken bir hata oluştu'
            ], 500);
        }
    }
} 