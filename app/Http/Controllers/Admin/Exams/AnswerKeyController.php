<?php

namespace App\Http\Controllers\Admin\Exams;

use App\Http\Controllers\Controller;
use App\Models\Exams\AnswerKey;
use App\Models\Exams\AnswerKeyDetail;
use App\Models\Institution;
use App\Models\Lesson;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\Exams\ExamSchema;
use Inertia\Inertia;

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
            'answer_key' => $answerKey->load(['schema', 'details'])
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

    public function lessonAnswers(Institution $institution, AnswerKey $answerKey, Lesson $lesson)
    {
        try {
            $answers = $answerKey->details()
                ->whereHas('answerKey.schema.details', function ($query) use ($lesson) {
                    $query->where('lesson_id', $lesson->id);
                })
                ->get();

            return Inertia::render('Admin/Institutions/Exams/AnswerKeys/LessonAnswers', [
                'answer_key' => $answerKey->load('schema'),
                'lesson' => $lesson,
                'answers' => $answers,
                'institution' => $institution
            ]);
        } catch (\Exception $e) {
            return back()->with('error', 'Ders cevapları görüntülenirken bir hata oluştu.');
        }
    }

    public function storeLessonAnswers(Request $request, Institution $institution, AnswerKey $answerKey, Lesson $lesson)
    {
        $request->validate([
            'answers' => 'required|array',
            'answers.*.question_number' => 'required|integer',
            'answers.*.book_number' => 'required|string|size:1',
            'answers.*.answer' => 'required|string|size:1',
            'answers.*.topic_id' => 'nullable|exists:topics,id',
        ], $this->validationMessages);

        try {
            DB::beginTransaction();

            foreach ($request->answers as $answer) {
                $answerKey->details()->create([
                    ...$answer,
                    'lesson_id' => $lesson->id
                ]);
            }

            DB::commit();

            return back()->with('success', 'Ders cevapları başarıyla eklendi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Ders cevapları eklenirken bir hata oluştu.');
        }
    }

    public function updateLessonAnswers(Request $request, Institution $institution, AnswerKey $answerKey, Lesson $lesson)
    {
        $request->validate([
            'answers' => 'required|array',
            'answers.*.id' => 'required|exists:answer_key_details,id',
            'answers.*.answer' => 'required|string|size:1',
        ], $this->validationMessages);

        try {
            DB::beginTransaction();

            foreach ($request->answers as $answer) {
                AnswerKeyDetail::where('id', $answer['id'])
                    ->where('answer_key_id', $answerKey->id)
                    ->update(['answer' => $answer['answer']]);
            }

            DB::commit();

            return back()->with('success', 'Ders cevapları başarıyla güncellendi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Ders cevapları güncellenirken bir hata oluştu.');
        }
    }

    public function destroyLessonAnswers(Institution $institution, AnswerKey $answerKey, Lesson $lesson)
    {
        try {
            DB::beginTransaction();

            $answerKey->details()
                ->whereHas('answerKey.schema.details', function ($query) use ($lesson) {
                    $query->where('lesson_id', $lesson->id);
                })
                ->delete();

            DB::commit();

            return back()->with('success', 'Ders cevapları başarıyla silindi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Ders cevapları silinirken bir hata oluştu.');
        }
    }
}
