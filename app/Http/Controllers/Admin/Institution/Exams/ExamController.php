<?php

namespace App\Http\Controllers\Admin\Institution\Exams;

use App\Http\Controllers\Controller;
use App\Models\Institution;
use App\Models\Exams\Exam;
use App\Models\Exams\ExamSchema;
use App\Models\Exams\AnswerKey;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use App\Exports\ExamParticipantTemplateExport;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\InstitutionExamExport;

class ExamController extends Controller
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
    ];

    public function index(Institution $institution)
    {
        try {

            return Inertia::render('Admin/Institutions/Exams/Index', [
                'institution' => $institution,
                'exams' => Inertia::defer(fn () => $institution->exams()
                    ->with(['answerKey', 'examSchema'])
                    ->latest()
                    ->get())
            ]);
        } catch (\Exception $e) {
            return back()->with('error', 'Sınavlar listelenirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function create(Institution $institution)
    {
        try {

            return Inertia::render('Admin/Institutions/Exams/Create', [
                'institution' => $institution,
                'answer_keys' => Inertia::defer(fn () => $institution->answerKeys()
                    ->where('is_active', true)
                    ->get()),
                'schemas' => Inertia::defer(fn () => ExamSchema::where('is_active', true)->get())
            ]);
        } catch (\Exception $e) {
            return back()->with('error', 'Sayfa yüklenirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function store(Request $request, Institution $institution)
    {
        try {
            DB::beginTransaction();

            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'description' => 'nullable|string',
                'answer_key_id' => 'required|exists:answer_keys,id',
                'exam_schema_id' => 'required|exists:exam_schemas,id',
                'exam_date' => 'nullable|date',
                'is_active' => 'boolean'
            ], $this->validationMessages);

            // Tarih formatını düzenle
            $examDate = $validated['exam_date'] ? date('Y-m-d H:i:s', strtotime($validated['exam_date'])) : null;

            // Kurumun sınavlarına ekle
            $exam = $institution->exams()->create([
                'name' => $validated['name'],
                'description' => $validated['description'],
                'answer_key_id' => $validated['answer_key_id'],
                'exam_schema_id' => $validated['exam_schema_id'],
                'exam_date' => $examDate,
                'type' => 'institution',
                'is_active' => $request->boolean('is_active', true)
            ]);

            DB::commit();

            return redirect()->route('admin.institutions.exams.index', $institution->id)
                ->with('success', 'Sınav başarıyla oluşturuldu.');

        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            throw $e;
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Sınav oluşturulurken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function show(Institution $institution, Exam $exam)
    {
        try {
            if ($exam->institution_id !== $institution->id) {
                abort(404);
            }

            return Inertia::render('Admin/Institutions/Exams/Show', [
                'institution' => $institution,
                'exam' => $exam->load(['answerKey', 'examSchema']),
                'participants' => Inertia::defer(fn () => $exam->participants()
                    ->with(['student'])
                    ->latest()
                    ->get()),
                'results' => Inertia::defer(fn () => $exam->results()
                    ->with(['student'])
                    ->latest()
                    ->get())
            ]);
        } catch (\Exception $e) {
            return back()->with('error', 'Sınav detayları görüntülenirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function edit(Institution $institution, Exam $exam)
    {
        try {
            if ($exam->institution_id !== $institution->id) {
                abort(404);
            }
            $exam->load(['answerKey', 'examSchema']);

            return Inertia::render('Admin/Institutions/Exams/Edit', [
                'institution' => $institution,
                'exam' => $exam,
                'answer_keys' => Inertia::defer(fn () => $institution->answerKeys()
                    ->where('is_active', true)
                    ->get()),
                'schemas' => Inertia::defer(fn () => ExamSchema::where('is_active', true)->get())
            ]);
        } catch (\Exception $e) {
            return back()->with('error', 'Sayfa yüklenirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function update(Request $request, Institution $institution, Exam $exam)
    {
        try {
            if ($exam->institution_id !== $institution->id) {
                abort(404);
            }
            if($exam->type == "system"){
                return back()->with('error', 'Sistem sınavları tarafınızca güncellenemez.Lütfen yönetici ile iletişime geçiniz.');
            }
            DB::beginTransaction();
            
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'description' => 'nullable|string',
                'answer_key_id' => 'required|exists:answer_keys,id',
                'exam_schema_id' => 'required|exists:exam_schemas,id',
                'exam_date' => 'nullable|date',
                'is_active' => 'boolean'
            ], $this->validationMessages);

            // Tarih formatını düzenle
            $examDate = $validated['exam_date'] ? date('Y-m-d H:i:s', strtotime($validated['exam_date'])) : null;

            $exam->update([
                'name' => $validated['name'],
                'description' => $validated['description'],
                'answer_key_id' => $validated['answer_key_id'],
                'exam_schema_id' => $validated['exam_schema_id'],
                'exam_date' => $examDate,
                'is_active' => $request->boolean('is_active', true)
            ]);

            DB::commit();

            return redirect()->route('admin.institutions.exams.index', $institution->id)
                ->with('success', 'Sınav başarıyla güncellendi.');

        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            throw $e;
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Sınav güncellenirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function destroy(Institution $institution, Exam $exam)
    {
        if($exam->type == "system"){
            return back()->with('error', 'Sistem sınavları tarafınızca silinemez.Lütfen yönetici ile iletişime geçiniz.');
        }
        try {
            if ($exam->institution_id !== $institution->id) {
                abort(404);
            }

            DB::beginTransaction();
            
            $exam->delete();

            DB::commit();

            return redirect()->route('admin.institutions.exams.index', $institution->id)
                ->with('success', 'Sınav başarıyla silindi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Sınav silinirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function downloadExcelTemplate(Institution $institution, Exam $exam)
    {
        try {
            return Excel::download(
                new ExamParticipantTemplateExport($exam),
                $exam->name . ' - Katılımcı Şablonu.xlsx'
            );
        } catch (\Exception $e) {
            return back()->with('error', 'Şablon indirilirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function importExcel(Request $request, Institution $institution, Exam $exam)
    {
        try {
            return Inertia::render('Admin/Institutions/Exams/Import/Excel', [
                'institution' => $institution,
                'exam' => $exam->load(['examSchema.details.lesson'])
            ]);
        } catch (\Exception $e) {
            return back()->with('error', 'Sayfa yüklenirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function importExcelStore(Request $request, Institution $institution, Exam $exam)
    {
        try {
            $request->validate([
                'excel_file' => 'required|file|mimes:xlsx,xls'
            ], [
                'excel_file.required' => 'Excel dosyası seçilmedi.',
                'excel_file.file' => 'Geçersiz dosya.',
                'excel_file.mimes' => 'Dosya formatı xlsx veya xls olmalıdır.'
            ]);

            $importService = new \App\Services\ExamParticipantImportService($exam);
            $result = $importService->processExcelFile($request->file('excel_file'));
            // Excel dosyasını geçici olarak sakla
            $path = $request->file('excel_file')->store('temp');
            
            // Session'a kaydet
            session([
                'exam_participant_import_file' => $path,
                'exam_participant_import_validated' => $result['validated_records'],
                'exam_participant_import_unvalidated' => $result['unvalidated_records']
            ]);

            return redirect()->route('admin.institutions.exams.import.excel.import.preview', [
                'institution' => $institution->id,
                'exam' => $exam->id
            ])->with('success', 'Excel dosyası başarıyla yüklendi.Lütfen kontrol edip onay veriniz.');

        } catch (\Illuminate\Validation\ValidationException $e) {
            throw $e;
        } catch (\Exception $e) {
            return back()->with('error', 'Excel dosyası yüklenirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function completeImportPage(Institution $institution, Exam $exam)
    {
        try {
            // Session'dan verileri al
            $validatedRecords = session('exam_participant_import_validated', []);
            $unvalidatedRecords = session('exam_participant_import_unvalidated', []);

            if (empty($validatedRecords) && empty($unvalidatedRecords)) {
                return redirect()->route('admin.institutions.exams.import.excel', [
                    'institution' => $institution->id,
                    'exam' => $exam->id
                ])->with('error', 'Önce Excel dosyası yüklemelisiniz.');
            }
            $validatedStudents = collect($validatedRecords)->pluck('student_id')->toArray();
            // Kurumun aktif öğrencilerini al (unvalidated kayıtlar için dropdown)
            $students = $institution->students()
                ->where('is_active', true)
                ->whereDoesntHave('examParticipants', function ($query) use ($exam) {
                    $query->where('exam_id', $exam->id);
                })
                ->whereNotIn('id', $validatedStudents)
                ->get(['id', 'user_id'])
                ->map(function ($student) {
                    return [
                        'value' => $student->id,
                        'label' => $student->user->name
                    ];
                });

            return Inertia::render('Admin/Institutions/Exams/Import/Preview', [
                'institution' => $institution,
                'exam' => $exam->load(['examSchema.details.lesson']),
                'validatedRecords' => $validatedRecords,
                'unvalidatedRecords' => $unvalidatedRecords,
                'students' => $students
            ]);

        } catch (\Exception $e) {
            return back()->with('error', 'Önizleme sayfası yüklenirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function completeImport(Request $request, Institution $institution, Exam $exam)
    {
        try {
            DB::beginTransaction();

            $request->validate([
                'validatedRecords' => 'required|array',
                'validatedRecords.*.student_id' => 'required|integer|exists:students,id',
                'validatedRecords.*.answers' => 'required|array',
                'validatedRecords.*.answers.*.lesson_id' => 'required|integer|exists:lessons,id',
                'validatedRecords.*.answers.*.correct_count' => 'required|integer|min:0',
                'validatedRecords.*.answers.*.wrong_count' => 'required|integer|min:0',
                'unvalidatedRecords' => 'array',
                'unvalidatedRecords.*.selected_student_id' => 'nullable|integer|exists:students,id',
                'unvalidatedRecords.*.answers' => 'required|array',
                'unvalidatedRecords.*.answers.*.lesson_id' => 'required|integer|exists:lessons,id',
                'unvalidatedRecords.*.answers.*.correct_count' => 'required|integer|min:0',
                'unvalidatedRecords.*.answers.*.wrong_count' => 'required|integer|min:0',
            ]);

            // Tüm kayıtları birleştir
            $allRecords = [];

            // Geçerli kayıtları ekle
            foreach ($request->validatedRecords as $record) {
                $allRecords[] = [
                    'student_id' => $record['student_id'],
                    'answers' => $record['answers']
                ];
            }

            // Geçersiz kayıtlardan seçilen öğrencileri ekle
            foreach ($request->unvalidatedRecords as $record) {
                if (!empty($record['selected_student_id'])) {
                    $allRecords[] = [
                        'student_id' => $record['selected_student_id'],
                        'answers' => $record['answers']
                    ];
                }
            }

            // Her kayıt için kontrol ve ekleme işlemi yap
            foreach ($allRecords as $record) {
                // Öğrencinin bu sınava daha önce kaydı var mı kontrol et
                $student = \App\Models\Student::find($record['student_id']);
                
                if ($exam->participants()->where('student_id', $record['student_id'])->exists()) {
                    throw new \Exception("{$student->user->name} isimli öğrenci bu sınava zaten kayıtlı.");
                }

                // Toplam değerleri hesapla
                $totalCorrect = 0;
                $totalWrong = 0;
                $totalEmpty = 0;
                $totalNet = 0;

                // Her ders için net hesapla ve toplamları güncelle
                $lessonNets = collect($record['answers'])->map(function ($answer) use (&$totalCorrect, &$totalWrong, &$totalEmpty, &$totalNet) {
                    $net = $answer['correct_count'] - ($answer['wrong_count'] / 4);
                    
                    $totalCorrect += $answer['correct_count'];
                    $totalWrong += $answer['wrong_count'];
                    $totalEmpty += $answer['empty_count'];
                    $totalNet += $net;

                    return [
                        'lesson_id' => $answer['lesson_id'],
                        'correct_count' => $answer['correct_count'],
                        'wrong_count' => $answer['wrong_count'],
                        'empty_count' => $answer['empty_count'],
                        'net' => $net
                    ];
                })->toArray();

                // Sınav katılımcısını oluştur
                $participant = $exam->participants()->create([
                    'student_id' => $record['student_id'],
                    'correct_answers' => $totalCorrect,
                    'wrong_answers' => $totalWrong,
                    'empty_answers' => $totalEmpty,
                    'net' => $totalNet,
                    'rankings' => [
                        'lesson_nets' => $lessonNets
                    ],
                    'status' => 'completed'
                ]);
            }

            // Session'daki geçici verileri temizle
            session()->forget([
                'exam_participant_import_file',
                'exam_participant_import_validated',
                'exam_participant_import_unvalidated'
            ]);

            DB::commit();

            return redirect()->route('admin.institutions.exams.participants.index', [
                'institution' => $institution->id,
                'exam' => $exam->id
            ])->with('success', count($allRecords) . ' öğrenci başarıyla sınava eklendi.');

        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            throw $e;
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', $e->getMessage());
        }
    }

    public function exportExcel(Institution $institution, Exam $exam)
    {
        return Excel::download(
            new InstitutionExamExport($institution, $exam),
            $exam->name . ' - Sonuçlar.xlsx'
        );
    }

    public function exportPdf(Institution $institution, Exam $exam)
    {
        return Excel::download(
            new InstitutionExamExport($institution, $exam),
            $exam->name . ' - Sonuçlar.pdf',
            \Maatwebsite\Excel\Excel::DOMPDF
        );
    }
} 
