<?php

namespace App\Http\Controllers\Admin\Institution\Exams;

use App\Http\Controllers\Controller;
use App\Models\Institution;
use App\Models\Exams\Exam;
use App\Models\Exams\ExamParticipant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ExamParticipantController extends Controller
{
    private array $validationMessages = [
        'student_id.required' => 'Öğrenci seçimi zorunludur.',
        'student_id.exists' => 'Seçilen öğrenci bulunamadı.',
        'student_ids.required' => 'En az bir öğrenci seçmelisiniz.',
        'student_ids.array' => 'Geçersiz öğrenci listesi.',
        'student_ids.*.exists' => 'Seçilen öğrencilerden bazıları bulunamadı.',
        'answers.required' => 'Cevaplar zorunludur.',
        'answers.array' => 'Geçersiz cevap listesi.',
        'answers.*.lesson_id.required' => 'Ders seçimi zorunludur.',
        'answers.*.lesson_id.exists' => 'Seçilen ders bulunamadı.',
        'answers.*.correct_count.required' => 'Doğru cevap sayısı zorunludur.',
        'answers.*.correct_count.integer' => 'Doğru cevap sayısı geçersiz bir değerdir.',
        'answers.*.correct_count.min' => 'Doğru cevap sayısı en az 0 olmalıdır.',
    ];

    public function index(Institution $institution, Exam $exam)
    {
        try {
            return Inertia::render('Admin/Institutions/Exams/Participants/Index', [
                'institution' => $institution,
                'exam' => $exam->load(['answerKey', 'examSchema']),
                'participants' => Inertia::defer(fn () => $exam->participants()
                    ->with(['student', 'results'])
                    ->latest()
                    ->get()),
            ]);
        } catch (\Exception $e) {
            return back()->with('error', 'Katılımcılar listelenirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function create(Institution $institution, Exam $exam)
    {
        try {
            return Inertia::render('Admin/Institutions/Exams/Participants/Create', [
                'institution' => $institution,
                'exam' => $exam->load(['answerKey', 'examSchema.details.lesson']),
                'available_students' => Inertia::defer(fn () => $institution->students()
                    ->whereDoesntHave('examParticipants', function ($query) use ($exam) {
                        $query->where('exam_id', $exam->id);
                    })
                    ->where('is_active', true)
                    ->get())
            ]);
        } catch (\Exception $e) {
            return back()->with('error', 'Sayfa yüklenirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function show(Institution $institution, Exam $exam, ExamParticipant $participant)
    {
        try {
            return Inertia::render('Admin/Institutions/Exams/Participants/Show', [
                'institution' => $institution,
                'exam' => $exam->load(['examSchema.details.lesson']),
                'participant' => $participant->load(['student', 'results'])
            ]);
        } catch (\Exception $e) {
            return back()->with('error', 'Katılımcı detayları yüklenirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function edit(Institution $institution, Exam $exam, ExamParticipant $participant)
    {
        try {
            // Eğer katılımcının sonucu varsa düzenlemeye izin verme
            if ($participant->results()->exists()) {
                return back()->with('error', 'Sonucu girilmiş bir katılımcının bilgileri düzenlenemez.');
            }

            // Rankings null ise boş bir array olarak başlat
            if (!$participant->rankings) {
                $participant->rankings = [
                    'lesson_nets' => $exam->examSchema->details->map(function ($detail) {
                        return [
                            'lesson_id' => $detail->lesson_id,
                            'correct_count' => 0,
                            'wrong_count' => 0,
                            'empty_count' => $detail->question_count,
                            'net' => 0
                        ];
                    })->toArray()
                ];
            }

            return Inertia::render('Admin/Institutions/Exams/Participants/Edit', [
                'institution' => $institution,
                'exam' => $exam->load(['answerKey', 'examSchema.details.lesson']),
                'participant' => $participant->load('student')
            ]);
        } catch (\Exception $e) {
            return back()->with('error', 'Sayfa yüklenirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function store(Request $request, Institution $institution, Exam $exam)
    {
        try {
            DB::beginTransaction();

            // Öğrencinin bu sınava daha önce kaydı var mı kontrol et
            $existingParticipant = $exam->participants()
                ->where('student_id', $request->student_id)
                ->exists();

            if ($existingParticipant) {
                throw new \Exception('Bu öğrenci zaten sınava kayıtlı.');
            }

            $validated = $request->validate([
                'student_id' => 'required|exists:students,id',
                'answers' => 'required|array',
                'answers.*.lesson_id' => 'required|exists:lessons,id',
                'answers.*.correct_count' => 'required|integer',
                'answers.*.wrong_count' => 'required|integer',
                'answers.*.empty_count' => 'required|integer',
            ], $this->validationMessages);

            // Sınav şemasından soru sayılarını kontrol et
            $exam->load('examSchema.details');
            foreach ($validated['answers'] as $answer) {
                $schemaDetail = $exam->examSchema->details
                    ->where('lesson_id', $answer['lesson_id'])
                    ->first();

                if (!$schemaDetail) {
                    throw new \Exception('Geçersiz ders seçimi.');
                }

                $totalAnswers = $answer['correct_count'] + $answer['wrong_count'] + $answer['empty_count'];
                if ($totalAnswers !== $schemaDetail->question_count) {
                    throw new \Exception('Toplam cevap sayısı, soru sayısı ile eşleşmiyor.');
                }
            }

            // Net hesaplaması ve kayıt
            $totalCorrect = collect($validated['answers'])->sum('correct_count');
            $totalWrong = collect($validated['answers'])->sum('wrong_count');
            $totalEmpty = collect($validated['answers'])->sum('empty_count');
            $totalNet = $totalCorrect - ($totalWrong / 4);

            $participant = $exam->participants()->create([
                'student_id' => $validated['student_id'],
                'correct_answers' => $totalCorrect,
                'wrong_answers' => $totalWrong,
                'empty_answers' => $totalEmpty,
                'net' => $totalNet,
                'rankings' => [
                    'lesson_nets' => collect($validated['answers'])->map(function ($answer) {
                        $net = $answer['correct_count'] - ($answer['wrong_count'] / 4);
                        return [
                            'lesson_id' => $answer['lesson_id'],
                            'correct_count' => $answer['correct_count'],
                            'wrong_count' => $answer['wrong_count'],
                            'empty_count' => $answer['empty_count'],
                            'net' => $net
                        ];
                    })->toArray()
                ]
            ]);

            DB::commit();

            return redirect()
                ->route('admin.institutions.exams.participants.index', [$institution->id, $exam->id])
                ->with('success', 'Katılımcı başarıyla eklendi.');

        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            throw $e;
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Katılımcı eklenirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function update(Request $request, Institution $institution, Exam $exam, ExamParticipant $participant)
    {
        try {
            // Eğer katılımcının sonucu varsa düzenlemeye izin verme
            if ($participant->results()->exists()) {
                return back()->with('error', 'Sonucu girilmiş bir katılımcının bilgileri düzenlenemez.');
            }

            DB::beginTransaction();

            $validated = $request->validate([
                'answers' => 'required|array',
                'answers.*.lesson_id' => 'required|exists:lessons,id',
                'answers.*.correct_count' => 'required|integer',
                'answers.*.wrong_count' => 'required|integer',
                'answers.*.empty_count' => 'required|integer',
            ], $this->validationMessages);

            // Sınav şemasından soru sayılarını kontrol et
            $exam->load('examSchema.details');
            foreach ($validated['answers'] as $answer) {
                $schemaDetail = $exam->examSchema->details
                    ->where('lesson_id', $answer['lesson_id'])
                    ->first();

                if (!$schemaDetail) {
                    throw new \Exception('Geçersiz ders seçimi.');
                }

                $totalAnswers = $answer['correct_count'] + $answer['wrong_count'] + $answer['empty_count'];
                if ($totalAnswers !== $schemaDetail->question_count) {
                    throw new \Exception('Toplam cevap sayısı, soru sayısı ile eşleşmiyor.');
                }
            }

            // Net hesaplaması ve güncelleme
            $totalCorrect = collect($validated['answers'])->sum('correct_count');
            $totalWrong = collect($validated['answers'])->sum('wrong_count');
            $totalEmpty = collect($validated['answers'])->sum('empty_count');
            $totalNet = $totalCorrect - ($totalWrong / 4);

            $participant->update([
                'correct_answers' => $totalCorrect,
                'wrong_answers' => $totalWrong,
                'empty_answers' => $totalEmpty,
                'net' => $totalNet,
                'rankings' => [
                    'lesson_nets' => collect($validated['answers'])->map(function ($answer) {
                        $net = $answer['correct_count'] - ($answer['wrong_count'] / 4);
                        return [
                            'lesson_id' => $answer['lesson_id'],
                            'correct_count' => $answer['correct_count'],
                            'wrong_count' => $answer['wrong_count'],
                            'empty_count' => $answer['empty_count'],
                            'net' => $net
                        ];
                    })->toArray()
                ]
            ]);

            DB::commit();

            return redirect()
                ->route('admin.institutions.exams.participants.index', [$institution->id, $exam->id])
                ->with('success', 'Katılımcı bilgileri başarıyla güncellendi.');

        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            throw $e;
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Katılımcı güncellenirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function destroy(Institution $institution, Exam $exam, ExamParticipant $participant)
    {
        try {
            // Eğer katılımcının sonucu varsa silmeye izin verme
            if ($participant->results()->exists()) {
                return back()->with('error', 'Sonucu girilmiş bir katılımcı silinemez.');
            }

            DB::beginTransaction();

            $participant->delete();

            DB::commit();

            return back()->with('success', 'Katılımcı başarıyla silindi.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Katılımcı silinirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function bulkDestroy(Request $request, Institution $institution, Exam $exam)
    {
        try {
            DB::beginTransaction();

            $validated = $request->validate([
                'participant_ids' => 'required|array',
                'participant_ids.*' => 'exists:exam_participants,id'
            ]);

            // Seçili katılımcılardan herhangi birinin sonucu var mı kontrol et
            $hasResults = ExamParticipant::whereIn('id', $validated['participant_ids'])
                ->whereHas('results')
                ->exists();

            if ($hasResults) {
                throw new \Exception('Sonucu girilmiş katılımcılar silinemez.');
            }

            $exam->participants()
                ->whereIn('id', $validated['participant_ids'])
                ->delete();

            DB::commit();

            return back()->with('success', 'Seçili katılımcılar başarıyla silindi.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Katılımcılar silinirken bir hata oluştu: ' . $e->getMessage());
        }
    }
} 