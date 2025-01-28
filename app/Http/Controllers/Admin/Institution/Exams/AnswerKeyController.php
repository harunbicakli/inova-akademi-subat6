<?php

namespace App\Http\Controllers\Admin\Institution\Exams;

use App\Http\Controllers\Controller;
use App\Models\Exams\AnswerKey;
use App\Models\Exams\AnswerKeyDetail;
use App\Models\Institution;
use App\Models\Lesson;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\Exams\ExamSchema;
use Inertia\Inertia;
use App\Exports\AnswerKeyExport;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\AnswerKeyTemplateExport;
use App\Models\Topic;
use App\Services\AnswerKeyImportService;

class AnswerKeyController extends Controller
{
    private array $validationMessages = [
        'name.required' => 'Cevap anahtarı adı zorunludur.',
        'name.string' => 'Cevap anahtarı adı metin olmalıdır.',
        'name.max' => 'Cevap anahtarı adı en fazla :max karakter olabilir.',
        'description.string' => 'Açıklama metin olmalıdır.',
        'exam_schema_id.required' => 'Sınav şeması seçimi zorunludur.',
        'exam_schema_id.exists' => 'Seçilen sınav şeması bulunamadı.',
        'is_active.boolean' => 'Aktiflik durumu geçersiz.',
        'details.required' => 'En az bir cevap girilmelidir.',
        'details.array' => 'Cevaplar geçersiz formatta.',
        'details.*.question_number.required' => 'Soru numarası zorunludur.',
        'details.*.question_number.integer' => 'Soru numarası sayı olmalıdır.',
        'details.*.book_number.required' => 'Kitapçık numarası zorunludur.',
        'details.*.book_number.string' => 'Kitapçık numarası geçersiz.',
        'details.*.answer.required' => 'Cevap zorunludur.',
        'details.*.answer.string' => 'Cevap geçersiz.',
        'details.*.lesson_id.required' => 'Ders seçimi zorunludur.',
        'details.*.lesson_id.exists' => 'Seçilen ders bulunamadı.',
        'details.*.topic_id.exists' => 'Seçilen konu bulunamadı.',
        'details.*.id.required' => 'Detay seçimi zorunludur.',
        'details.*.id.exists' => 'Seçilen cevap anahtarı detayı bulunamadı.',
    ];

    public function index(Institution $institution)
    {
        return Inertia::render('Admin/Institutions/Exams/AnswerKeys/Index', [
            'answerKeys' => Inertia::lazy(fn () => $institution->answerKeys()->with(['schema'])->get()),
            'institution' => $institution
        ]);
    }

    public function create(Institution $institution)
    {
        return Inertia::render('Admin/Institutions/Exams/AnswerKeys/Create',[
            "exam_schemas" => Inertia::lazy(fn () => ExamSchema::where('is_active', true)->with("details.lesson")->get()),
            "institution" => $institution
        ]);
    }

    public function store(Request $request, Institution $institution)
    {
        try {
            $request->validate([
                'name' => 'required|string|max:255',
                'description' => 'nullable|string',
                'exam_schema_id' => 'required|exists:exam_schemas,id',
                'is_active' => 'boolean',
                'details' => 'required|array',
                'details.*.question_number' => 'required|integer',
                'details.*.book_number' => 'required|string|size:1',
                'details.*.answer' => 'required|string|size:1',
                'details.*.lesson_id' => 'required|exists:lessons,id',
                'details.*.topic_id' => 'nullable|exists:topics,id',
            ], $this->validationMessages);
            DB::beginTransaction();

            $answerKey = $institution->answerKeys()->create([
                'name' => $request->name,
                'description' => $request->description,
                'exam_schema_id' => $request->exam_schema_id,
                'is_active' => $request->is_active
            ]);

            $answerKey->details()->createMany($request->details);

            DB::commit();

            return redirect()
                ->route('admin.institutions.exams.answer-keys.show', [$institution->id, $answerKey->id])
                ->with('success', 'Cevap anahtarı başarıyla oluşturuldu.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Cevap anahtarı oluşturulurken bir hata oluştu.'.$e->getMessage());
        }
    }

    public function show(Institution $institution, AnswerKey $answerKey)
    {
        return Inertia::render('Admin/Institutions/Exams/AnswerKeys/Show', [
            'institution' => $institution,
            'answer_key' => Inertia::lazy(fn () => $answerKey->load([
                'schema.details.lesson',
                'details.topic',
                'details.lesson'
            ]))
        ]);
    }

    public function edit(Institution $institution, AnswerKey $answerKey)
    {
        return Inertia::render('Admin/Institutions/Exams/AnswerKeys/Edit', [
            'answer_key' => Inertia::lazy(fn () => $answerKey->load(['schema.details.lesson', 'details.topic'])),
            "institution" => $institution
        ]);
    }

    public function update(Request $request, Institution $institution, AnswerKey $answerKey)
    {
        try {
            $request->validate([
                'name' => 'required|string|max:255',
                'description' => 'nullable|string',
                'is_active' => 'boolean',
                'details' => 'required|array',
                'details.*.question_number' => 'required|integer',
                'details.*.book_number' => 'required|string|size:1',
                'details.*.answer' => 'required|string|size:1',
                'details.*.lesson_id' => 'required|exists:lessons,id',
                'details.*.topic_id' => 'nullable|exists:topics,id',
            ], $this->validationMessages);
            DB::beginTransaction();

            $answerKey->update([
                'name' => $request->name,
                'description' => $request->description,
                'is_active' => $request->is_active
            ]);

            // Mevcut detayları sil ve yenilerini ekle
            $answerKey->details()->delete();
            $answerKey->details()->createMany($request->details);

            DB::commit();

            return back()->with('success', 'Cevap anahtarı başarıyla güncellendi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Cevap anahtarı güncellenirken bir hata oluştu.'.$e->getMessage());
        }
    }

    public function destroy(Institution $institution, AnswerKey $answerKey)
    {
        try {
            DB::beginTransaction();

            $answerKey->delete();

            DB::commit();

            return redirect()
                ->route('admin.institutions.exams.answer-keys.index', $institution->id)
                ->with('success', 'Cevap anahtarı başarıyla silindi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Cevap anahtarı silinirken bir hata oluştu.');
        }
    }

    /**
     * Belirli bir dersin cevaplarını görüntüle
     */
    public function lessonAnswers(Institution $institution, AnswerKey $answerKey, Lesson $lesson)
    {
        try {
            // Dersin cevaplarını ve konularını getir
            $answers = $answerKey->details()
                ->where('lesson_id', $lesson->id)
                ->with(['topic'])
                ->get();

            // Dersin tüm konularını getir
            $topics = $lesson->topics()
                ->where('is_active', true)
                ->orderBy('order')
                ->get(['id', 'name', 'code', 'grade'])
                ->map(function ($topic) {
                    return [
                        'id' => $topic->id,
                        'name' => $topic->name,
                        'code' => $topic->code,
                        'grade' => $topic->grade,
                        'filter' => sprintf('%s %s %d', $topic->name, $topic->code, $topic->grade)
                    ];
                });

            return Inertia::render('Admin/Institutions/Exams/AnswerKeys/LessonAnswers', [
                'answer_key' => $answerKey->load('schema'),
                'lesson' => $lesson,
                'answers' => $answers,
                'topics' => $topics,
                'institution' => $institution
            ]);
        } catch (\Exception $e) {
            return back()->with('error', 'Ders cevapları görüntülenirken bir hata oluştu.');
        }
    }

    /**
     * Belirli bir dersin cevaplarını ve konularını güncelle
     */
    public function updateLessonAnswers(Request $request, Institution $institution, AnswerKey $answerKey, Lesson $lesson)
    {
        $request->validate([
            'answers' => 'required|array',
            'answers.*.id' => 'required|exists:answer_key_details,id',
            'answers.*.topic_id' => 'nullable|exists:topics,id'
        ], $this->validationMessages);

        try {
            DB::beginTransaction();

            foreach ($request->answers as $answer) {
                AnswerKeyDetail::where('id', $answer['id'])
                    ->where('answer_key_id', $answerKey->id)
                    ->update([
                        'topic_id' => $answer['topic_id'] ?? null
                    ]);
            }

            DB::commit();

            return back()->with('success', 'Ders cevapları ve konuları başarıyla güncellendi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Ders cevapları ve konuları güncellenirken bir hata oluştu.'.$e->getMessage());
        }
    }

    /**
     * Cevap anahtarını excel olarak dışa aktar
     */
    public function export(Request $request, Institution $institution, AnswerKey $answerKey)
    {
        try {
            $includeTopics = $request->boolean('include_topics', true);
            
            $answers = $answerKey->details()
                ->with(['lesson', 'topic'])
                ->orderBy('lesson_id')
                ->orderBy('question_number')
                ->orderBy('book_number')
                ->get();

            // Benzersiz dosya adı oluştur
            $date = now()->format('Y-m-d_His');
            $random = substr(str_shuffle('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'), 0, 6);
            $filename = sprintf('%s_%s_%s.xlsx', $answerKey->name, $date, $random);

            return Excel::download(
                new AnswerKeyExport($answers, $includeTopics),
                $filename
            );

        } catch (\Exception $e) {
            return back()->with('error', 'Excel dosyası oluşturulurken bir hata oluştu.');
        }
    }

    /**
     * Seçilen şemaya göre örnek Excel şablonu indir
     */
    public function downloadTemplate(Request $request, Institution $institution)
    {
        try {
            $request->validate([
                'exam_schema_id' => 'required|exists:exam_schemas,id',
                'book_types' => 'required|array|min:1',
                'book_types.*' => 'required|string|size:1'
            ], [
                'exam_schema_id.required' => 'Sınav şeması seçimi zorunludur.',
                'exam_schema_id.exists' => 'Seçilen sınav şeması bulunamadı.',
                'book_types.required' => 'En az bir kitapçık türü seçilmelidir.',
                'book_types.array' => 'Kitapçık türleri geçersiz formatta.',
                'book_types.min' => 'En az bir kitapçık türü seçilmelidir.',
                'book_types.*.required' => 'Kitapçık türü boş olamaz.',
                'book_types.*.string' => 'Kitapçık türü geçersiz.',
                'book_types.*.size' => 'Kitapçık türü tek karakter olmalıdır.',
            ]);

            $schema = ExamSchema::with('details.lesson.topics')->findOrFail($request->exam_schema_id);
            
            return Excel::download(
                new AnswerKeyTemplateExport($schema, $request->book_types),
                'Cevap Anahtarı Şablonu.xlsx'
            );

        } catch (\Exception $e) {
            return back()->with('error', 'Şablon oluşturulurken bir hata oluştu: ' . $e->getMessage());
        }
    }

    /**
     * Import session'ı kontrol et
     */
    public function checkImportSession(Request $request, Institution $institution)
    {
        if (!$request->session()->has('import_data')) {
            return redirect()->route('admin.institutions.exams.answer-keys.create', $institution->id);
        }

        $data = $request->session()->get('import_data');
        return Inertia::render('Admin/Institutions/Exams/AnswerKeys/ImportPreview', $data);
    }

    /**
     * Excel dosyasını önizle
     */
    public function previewImport(Request $request, Institution $institution)
    {
        try {
            $request->validate([
                'file' => 'required|file|mimes:xlsx,xls',
                'exam_schema_id' => 'required|exists:exam_schemas,id',
                'name' => 'required|string|max:255',
                'description' => 'nullable|string',
                'is_active' => 'boolean'
            ], $this->validationMessages);

            $schema = ExamSchema::with('details.lesson')->findOrFail($request->exam_schema_id);
            
            $excelService = new AnswerKeyImportService();
            $result = $excelService->processExcelFile($request->file('file'), $schema);
            
            // Ek validasyonları yap
            $additionalErrors = $excelService->validateImportedData(
                collect($result['importedData']->flatten(1)), 
                $result['bookTypes']
            );
            
            $data = [
                'importedData' => $result['importedData'],
                'bookTypes' => $result['bookTypes'],
                'schema' => $schema,
                'formData' => [
                    'name' => $request->name,
                    'description' => $request->description,
                    'is_active' => $request->boolean('is_active', true),
                    'exam_schema_id' => $request->exam_schema_id
                ],
                'errors' => $result['errors']->merge($additionalErrors),
                'institution' => $institution
            ];

            // Session'a kaydet
            $request->session()->put('import_data', $data);

            return redirect()->route('admin.institutions.exams.answer-keys.check-import', $institution->id);

        } catch (\Exception $e) {
            \Log::error('Excel import hatası:', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return back()->with('error', 'Excel dosyası okunurken bir hata oluştu: ' . $e->getMessage());
        }
    }
}
