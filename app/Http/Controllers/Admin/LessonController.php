<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Lesson;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class LessonController extends Controller
{
    public function __construct()
    {
        $this->middleware(['auth', 'role:admin']);
    }

    public function index(): Response
    {
        return Inertia::render('Admin/Lessons/Index', [
            'lessons' => Lesson::latest()->get()
        ]);
    }

    public function create(): Response
    {
        // Otomatik kod oluşturma
        $code = 'DERS-' . strtoupper(Str::random(6));
        
        return Inertia::render('Admin/Lessons/Create', [
            'preset_code' => $code
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:255|unique:lessons',
            'grade' => 'required|array|min:1',
            'grade.*' => 'required|integer|min:9|max:12',
            'is_active' => 'boolean'
        ]);

        try {
            Lesson::create($request->all());
            return redirect()->route('admin.lessons.index')
                ->with('success', 'Ders başarıyla oluşturuldu.');
        } catch (\Exception $e) {
            return back()->with('error', 'Ders oluşturulurken bir hata oluştu.');
        }
    }

    public function edit(Lesson $lesson): Response
    {
        return Inertia::render('Admin/Lessons/Edit', [
            'lesson' => $lesson
        ]);
    }

    public function update(Request $request, Lesson $lesson)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:255|unique:lessons,code,' . $lesson->id,
            'grade' => 'required|array|min:1',
            'grade.*' => 'required|integer|min:9|max:12',
            'is_active' => 'boolean'
        ]);

        try {
            $lesson->update($request->all());
            return redirect()->route('admin.lessons.index')
                ->with('success', 'Ders başarıyla güncellendi.');
        } catch (\Exception $e) {
            return back()->with('error', 'Ders güncellenirken bir hata oluştu.');
        }
    }

    public function destroy(Lesson $lesson)
    {
        try {
            $lesson->delete();
            return back()->with('success', 'Ders başarıyla silindi.');
        } catch (\Exception $e) {
            return back()->with('error', 'Ders silinirken bir hata oluştu.');
        }
    }

    public function bulkDestroy(Request $request)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:lessons,id'
        ]);

        try {
            Lesson::whereIn('id', $request->ids)->delete();
            return back()->with('success', 'Seçili dersler başarıyla silindi.');
        } catch (\Exception $e) {
            return back()->with('error', 'Dersler silinirken bir hata oluştu.');
        }
    }

    public function bulkToggleActive(Request $request)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:lessons,id',
            'is_active' => 'required|boolean'
        ]);

        try {
            Lesson::whereIn('id', $request->ids)
                ->update(['is_active' => $request->is_active]);

            $message = $request->is_active 
                ? 'Seçili dersler başarıyla aktif edildi.' 
                : 'Seçili dersler başarıyla deaktif edildi.';

            return back()->with('success', $message);
        } catch (\Exception $e) {
            return back()->with('error', 'İşlem sırasında bir hata oluştu.');
        }
    }

    public function list()
    {
        try {
            $lessons = Lesson::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'code', 'grade']);

            return response()->json([
                'success' => true,
                'data' => $lessons,
                'message' => 'Dersler başarıyla listelendi.'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'errors' => ['Dersler listelenirken bir hata oluştu.'],
                'message' => 'Dersler listelenirken bir hata oluştu.'
            ], 500);
        }
    }

}
