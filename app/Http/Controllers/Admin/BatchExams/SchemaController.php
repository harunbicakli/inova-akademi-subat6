<?php

namespace App\Http\Controllers\Admin\BatchExams;

use App\Http\Controllers\Controller;
use App\Models\Exams\ExamSchema;
use App\Models\Exams\ExamSchemaDetail;
use App\Models\Lesson;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class SchemaController extends Controller
{
    private array $validationMessages = [
        'name.required' => 'Şema adı zorunludur.',
        'name.string' => 'Şema adı metin olmalıdır.',
        'name.max' => 'Şema adı en fazla :max karakter olabilir.',
        'description.string' => 'Açıklama metin olmalıdır.',
        'is_active.boolean' => 'Aktiflik durumu geçersiz.',
        'details.required' => 'En az bir ders seçmelisiniz.',
        'details.array' => 'Dersler listesi geçersiz.',
        'details.min' => 'En az bir ders seçmelisiniz.',
        'details.*.lesson_id.required' => 'Ders seçimi zorunludur.',
        'details.*.lesson_id.exists' => 'Seçilen ders bulunamadı.',
        'details.*.question_count.required' => 'Soru sayısı zorunludur.',
        'details.*.question_count.integer' => 'Soru sayısı tam sayı olmalıdır.',
        'details.*.question_count.min' => 'Soru sayısı en az :min olmalıdır.'
    ];

    public function index()
    {
        try {
            return Inertia::render('Admin/Exams/Schemas/Index', [
                'schemas' => Inertia::lazy(fn () => ExamSchema::with(['details.lesson'])
                    ->latest()
                    ->get())
            ]);
        } catch (Exception $e) {
            return redirect()->back()
                ->with('error', 'Sınav şemaları listelenirken bir hata oluştu.');
        }
    }

    public function create()
    {
        try {
            return Inertia::render('Admin/Exams/Schemas/Create');
        } catch (Exception $e) {
            return redirect()->back()
                ->with('error', 'Sayfa yüklenirken bir hata oluştu.');
        }
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'is_active' => 'boolean',
            'details' => 'required|array|min:1',
            'details.*.lesson_id' => 'required|exists:lessons,id',
            'details.*.question_count' => 'required|integer|min:1'
        ], $this->validationMessages);

        try {
            DB::beginTransaction();

            $schema = ExamSchema::create([
                'name' => $request->name,
                'description' => $request->description,
                'is_active' => $request->is_active
            ]);

            foreach ($request->details as $detail) {
                $schema->details()->create([
                    'lesson_id' => $detail['lesson_id'],
                    'question_count' => $detail['question_count']
                ]);
            }

            DB::commit();

            return redirect()->route('admin.exams.schemas.index')
                ->with('success', 'Sınav şeması başarıyla oluşturuldu.');
        } catch (Exception $e) {
            DB::rollBack();
            return redirect()->back()
                ->with('error', 'Sınav şeması oluşturulurken bir hata oluştu.');
        }
    }

    public function edit(ExamSchema $schema)
    {
        try {
            $schema->load('details.lesson');
            
            return Inertia::render('Admin/Exams/Schemas/Edit', [
                'schema' => $schema
            ]);
        } catch (Exception $e) {
            return redirect()->back()
                ->with('error', 'Sayfa yüklenirken bir hata oluştu.');
        }
    }

    public function update(Request $request, ExamSchema $schema)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'is_active' => 'boolean',
            'details' => 'required|array|min:1',
            'details.*.lesson_id' => 'required|exists:lessons,id',
            'details.*.question_count' => 'required|integer|min:1'
        ], $this->validationMessages);

        try {
            DB::beginTransaction();

            $schema->update([
                'name' => $request->name,
                'description' => $request->description,
                'is_active' => $request->is_active
            ]);

            // Mevcut detayları silelim
            $schema->details()->delete();

            // Yeni detayları ekleyelim
            foreach ($request->details as $detail) {
                $schema->details()->create([
                    'lesson_id' => $detail['lesson_id'],
                    'question_count' => $detail['question_count']
                ]);
            }

            DB::commit();

            return redirect()->route('admin.exams.schemas.index')
                ->with('success', 'Sınav şeması başarıyla güncellendi.');
        } catch (Exception $e) {
            DB::rollBack();
            return redirect()->back()
                ->with('error', 'Sınav şeması güncellenirken bir hata oluştu.');
        }
    }

    public function destroy(ExamSchema $schema)
    {
        try {
            DB::beginTransaction();

            $schema->delete();

            DB::commit();

            return redirect()->route('admin.exams.schemas.index')
                ->with('success', 'Sınav şeması başarıyla silindi.');
        } catch (Exception $e) {
            DB::rollBack();
            return redirect()->back()
                ->with('error', 'Sınav şeması silinirken bir hata oluştu.');
        }
    }
}
