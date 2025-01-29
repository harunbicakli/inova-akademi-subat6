<?php

namespace App\Http\Controllers\Admin\BatchExams;

use App\Http\Controllers\Controller;
use App\Models\Exams\BatchExam;
use App\Models\Exams\Exam;
use App\Models\Exams\AnswerKey;
use App\Models\Exams\ExamSchema;
use App\Models\Institution;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class BatchExamController extends Controller
{
    private array $validationMessages = [
        'name.required' => 'Sınav adı zorunludur.',
        'name.string' => 'Sınav adı metin olmalıdır.',
        'name.max' => 'Sınav adı en fazla :max karakter olabilir.',
        'description.string' => 'Açıklama metin olmalıdır.',
        'answer_key_id.required' => 'Cevap anahtarı seçimi zorunludur.',
        'answer_key_id.exists' => 'Seçilen cevap anahtarı bulunamadı.',
        'exam_schema_id.required' => 'Sınav şeması seçimi zorunludur.',
        'exam_schema_id.exists' => 'Seçilen sınav şeması bulunamadı.',
        'exam_date.date' => 'Geçerli bir tarih giriniz.',
        'is_active.boolean' => 'Aktiflik durumu geçersiz.',
        'institutions.required' => 'En az bir kurum seçmelisiniz.',
        'institutions.array' => 'Kurumlar listesi geçersiz.',
        'institutions.*.id.required' => 'Kurum seçimi zorunludur.',
        'institutions.*.id.exists' => 'Seçilen kurum bulunamadı.',
    ];

    public function index()
    {
        return Inertia::render('Admin/BatchExams/Index', [
            'batch_exams' => Inertia::lazy(fn () => BatchExam::with(['institutions', 'answerKey', 'examSchema'])
                ->latest()
                ->get())
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/BatchExams/Create', [
            'institutions' => Inertia::lazy(fn () => Institution::where('is_active', true)->get()),
            'answer_keys' => Inertia::lazy(fn () => AnswerKey::where('is_active', true)->get()),
            'schemas' => Inertia::lazy(fn () => ExamSchema::where('is_active', true)->get())
        ]);
    }

    public function store(Request $request)
    {
        try {
            DB::beginTransaction();

            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'description' => 'nullable|string',
                'answer_key_id' => 'required|exists:answer_keys,id',
                'exam_schema_id' => 'required|exists:exam_schemas,id',
                'exam_date' => 'nullable|date',
                'is_active' => 'boolean',
                'institutions' => 'required|array|min:1',
                'institutions.*.id' => 'required|exists:institutions,id'
            ], $this->validationMessages);

            // BatchExam oluştur
            $batchExam = BatchExam::create([
                'name' => $validated['name'],
                'description' => $validated['description'],
                'answer_key_id' => $validated['answer_key_id'],
                'exam_schema_id' => $validated['exam_schema_id'],
                'exam_date' => $validated['exam_date'],
                'is_active' => $request->boolean('is_active', true)
            ]);

            // Kurumları ekle
            $institutionIds = collect($validated['institutions'])->pluck('id')->toArray();
            $batchExam->institutions()->attach($institutionIds);

            // Her kurum için exam kaydı oluştur
            foreach ($institutionIds as $institutionId) {
                Exam::create([
                    'name' => $validated['name'],
                    'description' => $validated['description'],
                    'exam_schema_id' => $validated['exam_schema_id'],
                    'answer_key_id' => $validated['answer_key_id'],
                    'batch_exam_id' => $batchExam->id,
                    'type' => 'system',
                    'institution_id' => $institutionId,
                    'exam_date' => $validated['exam_date'],
                    'is_active' => $request->boolean('is_active', true)
                ]);
            }

            DB::commit();

            return redirect()->route('admin.batch-exams.index')
                ->with('success', 'Toplu sınav başarıyla oluşturuldu.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Toplu sınav oluşturulurken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function edit(BatchExam $batchExam)
    {
        $batchExam->load(['institutions', 'answerKey', 'examSchema']);

        return Inertia::render('Admin/BatchExams/Edit', [
            'batch_exam' => $batchExam,
            'institutions' => Inertia::lazy(fn () => Institution::where('is_active', true)->get()),
            'answer_keys' => Inertia::lazy(fn () => AnswerKey::where('is_active', true)->get()),
            'schemas' => Inertia::lazy(fn () => ExamSchema::where('is_active', true)->get())
        ]);
    }

    public function update(Request $request, BatchExam $batchExam)
    {
        try {
            DB::beginTransaction();

            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'description' => 'nullable|string',
                'answer_key_id' => 'required|exists:answer_keys,id',
                'exam_schema_id' => 'required|exists:exam_schemas,id',
                'exam_date' => 'nullable|date',
                'is_active' => 'boolean',
                'institutions' => 'required|array|min:1',
                'institutions.*.id' => 'required|exists:institutions,id'
            ], $this->validationMessages);

            // Tarih formatını düzenle
            $examDate = $validated['exam_date'] ? date('Y-m-d H:i:s', strtotime($validated['exam_date'])) : null;

            // BatchExam güncelle
            $batchExam->update([
                'name' => $validated['name'],
                'description' => $validated['description'],
                'answer_key_id' => $validated['answer_key_id'],
                'exam_schema_id' => $validated['exam_schema_id'],
                'exam_date' => $examDate,
                'is_active' => $request->boolean('is_active', true)
            ]);

            // Kurumları güncelle
            $newInstitutionIds = collect($validated['institutions'])->pluck('id')->toArray();
            $oldInstitutionIds = $batchExam->institutions()->pluck('institutions.id')->toArray();

            // Kaldırılacak kurumlar
            $removeInstitutionIds = array_diff($oldInstitutionIds, $newInstitutionIds);
            // Eklenecek kurumlar
            $addInstitutionIds = array_diff($newInstitutionIds, $oldInstitutionIds);

            // Kaldırılan kurumların exam kayıtlarını sil
            if (!empty($removeInstitutionIds)) {
                Exam::where('batch_exam_id', $batchExam->id)
                    ->whereIn('institution_id', $removeInstitutionIds)
                    ->delete();
            }

            // Yeni kurumlar için exam kayıtları oluştur
            foreach ($addInstitutionIds as $institutionId) {
                Exam::create([
                    'name' => $validated['name'],
                    'description' => $validated['description'],
                    'exam_schema_id' => $validated['exam_schema_id'],
                    'answer_key_id' => $validated['answer_key_id'],
                    'batch_exam_id' => $batchExam->id,
                    'type' => 'system',
                    'institution_id' => $institutionId,
                    'exam_date' => $examDate,
                    'is_active' => $request->boolean('is_active', true)
                ]);
            }

            // Mevcut exam kayıtlarını güncelle
            Exam::where('batch_exam_id', $batchExam->id)
                ->whereIn('institution_id', array_intersect($oldInstitutionIds, $newInstitutionIds))
                ->update([
                    'name' => $validated['name'],
                    'description' => $validated['description'],
                    'exam_schema_id' => $validated['exam_schema_id'],
                    'answer_key_id' => $validated['answer_key_id'],
                    'exam_date' => $examDate,
                    'is_active' => $request->boolean('is_active', true)
                ]);

            // Kurum ilişkilerini güncelle
            $batchExam->institutions()->sync($newInstitutionIds);

            DB::commit();

            return redirect()->route('admin.batch-exams.index')
                ->with('success', 'Toplu sınav başarıyla güncellendi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Toplu sınav güncellenirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function destroy(BatchExam $batchExam)
    {
        try {
            DB::beginTransaction();

            // İlişkili exam kayıtlarını sil
            Exam::where('batch_exam_id', $batchExam->id)->delete();
            
            // BatchExam'i sil
            $batchExam->delete();

            DB::commit();

            return redirect()->route('admin.batch-exams.index')
                ->with('success', 'Toplu sınav başarıyla silindi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Toplu sınav silinirken bir hata oluştu.');
        }
    }

    public function show(BatchExam $batchExam)
    {
        return Inertia::render('Admin/BatchExams/Show', [
            'batch_exam' => $batchExam->load(['institutions', 'answerKey', 'examSchema']),
            'detail' => Inertia::lazy(fn () => [
                'institutions' => $batchExam->institutions,
                'answer_key' => $batchExam->answerKey,
                'exam_schema' => $batchExam->examSchema,
                'exams' => Exam::where('batch_exam_id', $batchExam->id)
                    ->with(['institution'])
                    ->get()
            ])
        ]);
    }
}
