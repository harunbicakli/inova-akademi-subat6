<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Topic;
use App\Models\Lesson;
use App\Exports\TopicsExport;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;
use App\Services\TopicImportService;
use App\Exports\TopicsTemplateExport;

class TopicController extends Controller
{
    private const GRADE_MIN = 9;
    private const GRADE_MAX = 12;
    private TopicImportService $importService;

    public function __construct(TopicImportService $importService)
    {
        $this->importService = $importService;
    }

    public function index(Request $request)
    {
        return Inertia::render('Admin/Topics/Index', [
            'lessons' => Lesson::select('id', 'name')->get(),
            'filters' => [
                'lesson_id' => $request->query('lesson_id') ? (int) $request->query('lesson_id') : '',
                'grade' => $request->query('grade') ? (int) $request->query('grade') : '',
                'global' => ''
            ]
        ]);
    }

    public function create(Request $request)
    {
        return Inertia::render('Admin/Topics/Create', [
            'lessons' => Lesson::select('id', 'name')->get(),
            'lesson_id' => $request->query('lesson_id'),
            'grade' => $request->query('grade')
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'lesson_id' => 'required|exists:lessons,id',
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:50',
            'grade' => 'required|integer|min:'.self::GRADE_MIN.'|max:'.self::GRADE_MAX,
            'order' => 'nullable|integer|min:0',
            'is_active' => 'boolean'
        ]);

        if (empty($validated['code'])) {
            $validated['code'] = Str::slug($validated['name']);
        }

        try {
            Topic::create($validated);
            
            return redirect()
                ->route('admin.topics.index', [
                    'lesson_id' => $validated['lesson_id'],
                    'grade' => $validated['grade']
                ])
                ->with('success', 'Konu başarıyla oluşturuldu.');
        } catch (\Exception $e) {
            return back()
                ->withInput()
                ->with('error', 'Konu oluşturulurken bir hata oluştu.');
        }
    }

    public function edit(Topic $topic)
    {
        return Inertia::render('Admin/Topics/Edit', [
            'topic' => $topic,
            'lessons' => Lesson::select('id', 'name')->get()
        ]);
    }

    public function update(Request $request, Topic $topic)
    {
        $validated = $request->validate([
            'lesson_id' => 'required|exists:lessons,id',
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:50',
            'grade' => 'required|integer|min:'.self::GRADE_MIN.'|max:'.self::GRADE_MAX,
            'order' => 'nullable|integer|min:0',
            'is_active' => 'boolean'
        ]);

        if (empty($validated['code'])) {
            $validated['code'] = Str::slug($validated['name']);
        }

        try {
            $topic->update($validated);
            
            return redirect()
                ->route('admin.topics.index', [
                    'lesson_id' => $validated['lesson_id'],
                    'grade' => $validated['grade']
                ])
                ->with('success', 'Konu başarıyla güncellendi.');
        } catch (\Exception $e) {
            return back()
                ->withInput()
                ->with('error', 'Konu güncellenirken bir hata oluştu.');
        }
    }

    public function destroy(Topic $topic)
    {
        try {
            $lesson_id = $topic->lesson_id;
            $grade = $topic->grade;
            
            $topic->delete();
            
            return redirect()
                ->route('admin.topics.index', [
                    'lesson_id' => $lesson_id,
                    'grade' => $grade
                ])
                ->with('success', 'Konu başarıyla silindi.');
        } catch (\Exception $e) {
            return back()->with('error', 'Konu silinirken bir hata oluştu.');
        }
    }

    public function bulkDestroy(Request $request)
    {
        $validated = $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:topics,id'
        ]);

        try {
            Topic::whereIn('id', $validated['ids'])->delete();
            return response()->json([
                'success' => true,
                'message' => 'Konular başarıyla silindi.'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Konular silinirken bir hata oluştu.'
            ], 500);
        }
    }

    public function bulkToggleActive(Request $request)
    {
        $validated = $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:topics,id',
            'is_active' => 'required|boolean'
        ]);

        try {
            Topic::whereIn('id', $validated['ids'])
                ->update(['is_active' => $validated['is_active']]);

            $message = $validated['is_active'] 
                ? 'Konular başarıyla aktif edildi.'
                : 'Konular başarıyla pasif edildi.';

            return response()->json([
                'success' => true,
                'message' => $message
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'İşlem sırasında bir hata oluştu.'
            ], 500);
        }
    }

    public function reorder(Request $request)
    {
        $validated = $request->validate([
            'lesson_id' => 'required|exists:lessons,id',
            'grade' => 'required|integer|min:'.self::GRADE_MIN.'|max:'.self::GRADE_MAX,
            'topic_ids' => 'required|array',
            'topic_ids.*' => 'exists:topics,id'
        ]);

        try {
            Topic::reorder(
                $validated['lesson_id'],
                $validated['grade'],
                $validated['topic_ids']
            );

            return response()->json([
                'success' => true,
                'message' => 'Konular başarıyla sıralandı.'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Konular sıralanırken bir hata oluştu.'
            ], 500);
        }
    }

    public function getByLesson(Request $request)
    {
        try {
            $validated = $request->validate([
                'lesson_id' => 'required|exists:lessons,id',
                'grade' => 'nullable|integer|min:'.self::GRADE_MIN.'|max:'.self::GRADE_MAX
            ]);
            $query = Topic::where('lesson_id', $validated['lesson_id']);

            // Eğer sınıf belirtilmişse sadece o sınıfın konularını getir
            if (isset($validated['grade'])) {
                $query->where('grade', $validated['grade']);
            }

            $topics = $query->orderBy('grade')
                ->orderBy('order')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $topics,
                'message' => 'Konular başarıyla getirildi.'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Konular getirilirken bir hata oluştu.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Show the form for importing topics.
     */
    public function importForm()
    {
        return Inertia::render('Admin/Topics/Import', [
            'lessons' => Lesson::select('id', 'name')->get(),
            'maxFileSize' => ini_get('upload_max_filesize')
        ]);
    }

    /**
     * Import topics from Excel file.
     */
    public function import(Request $request)
    {
        $request->validate([
            'file' => [
                'required',
                'file',
                'mimes:xlsx,xls',
                'max:' . (2 * 1024) // 2MB
            ]
        ]);

        try {
            $importData = $this->importService->analyze($request->file('file'));

            if ($importData->hasErrors()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Excel dosyası analiz edilirken hatalar oluştu.',
                    'errors' => $importData->errors
                ], 422);
            }

            // Analiz sonuçlarını session'a kaydet
            session(['topic_import_data' => $importData->toArray()]);

            return response()->json([
                'success' => true,
                'data' => $importData->toArray(),
                'message' => 'Excel dosyası başarıyla analiz edildi.'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Excel dosyası analiz edilirken bir hata oluştu.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Download import template.
     */
    public function downloadTemplate()
    {
        try {
            return Excel::download(
                new TopicsTemplateExport(),
                'konular-import-sablonu.xlsx'
            );
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Şablon indirme sırasında bir hata oluştu: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Complete the import process.
     */
    public function completeImport(Request $request)
    {
        // Session'dan import verilerini al
        $importData = session('topic_import_data');
        if (!$importData) {
            return response()->json([
                'success' => false,
                'message' => 'Import verileri bulunamadı. Lütfen önce Excel dosyasını yükleyin.'
            ], 422);
        }

        // Validasyon kurallarını hazırla
        $rules = [
            'lesson_mappings' => 'required_without:default_lesson_id|array',
            'default_lesson_id' => 'required_without:lesson_mappings|exists:lessons,id',
        ];

        // Eğer Excel'de sınıf sütunu yoksa, varsayılan sınıf zorunlu olsun
        if (!$importData['hasGradeColumn']) {
            $rules['default_grade'] = 'required|integer|min:'.self::GRADE_MIN.'|max:'.self::GRADE_MAX;
        }

        $request->validate($rules);

        try {
            // Ders eşleştirmelerini hazırla
            $lessonMappings = $request->lesson_mappings ?? [];
            if ($request->default_lesson_id) {
                $lessonMappings['default'] = $request->default_lesson_id;
            }

            // Import işlemini gerçekleştir
            $this->importService->import(
                $importData['rows'],
                $lessonMappings,
                $request->default_grade
            );

            // Session'dan import verilerini temizle
            session()->forget('topic_import_data');

            return response()->json([
                'success' => true,
                'message' => 'Konular başarıyla içe aktarıldı.'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Konular içe aktarılırken bir hata oluştu.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Export topics to Excel.
     */
    public function export(Request $request)
    {
        $validated = $request->validate([
            'lesson_id' => 'required|exists:lessons,id',
            'grade' => 'nullable|array',
            'grade.*' => 'nullable|integer|min:'.self::GRADE_MIN.'|max:'.self::GRADE_MAX
        ]);

        try {
            $exporter = new TopicsExport($validated['lesson_id'], $validated['grade'] ?? null);
            
            return Excel::download(
                $exporter,
                $exporter->getFileName()
            );
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Excel dosyası oluşturulurken bir hata oluştu.'
            ], 500);
        }
    }

    /**
     * Sınıflara göre konuları listeler
     */
    public function list(Request $request)
    {
        try {
            $validated = $request->validate([
                'grades' => 'required|array',
                'grades.*' => 'required|integer|min:1|max:12',
                'lesson_id' => 'required|exists:lessons,id'
            ]);

            $topics = Topic::where('lesson_id', $validated['lesson_id'])
                ->whereIn('grade', $validated['grades'])
                ->where('is_active', true)
                ->orderBy('order')
                ->get(['id', 'name', 'grade', 'code'])
                ->map(function ($topic) {
                    return [
                        'id' => $topic->id,
                        'name' => $topic->name,
                        'grade' => $topic->grade,
                        'code' => $topic->code,
                        'filter' => sprintf('%s %s %d', $topic->name, $topic->code, $topic->grade)
                    ];
                });

            return response()->json([
                'success' => true,
                'data' => $topics,
                'message' => 'Konular başarıyla listelendi.'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'errors' => ['Konular listelenirken bir hata oluştu.'],
                'message' => 'Konular listelenirken bir hata oluştu.'
            ], 500);
        }
    }
}
