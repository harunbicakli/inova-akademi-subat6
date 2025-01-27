<?php

namespace App\Http\Controllers\Admin\Institution\Classroom;

use App\Http\Controllers\Controller;
use App\Models\Institution;
use App\Models\InstitutionClassroom;
use App\Models\InstitutionClassroomSchedule;
use App\Models\InstitutionClassroomCurriculum;
use App\Models\Lesson;
use App\Models\Topic;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Illuminate\Validation\ValidationException;
use App\Exports\CurriculumExport;
use Maatwebsite\Excel\Facades\Excel;

class CurriculumController extends Controller
{
    public function index(Institution $institution, InstitutionClassroom $classroom, InstitutionClassroomSchedule $schedule)
    {
        $uniqueLessons = $schedule->getUniqueSlotLessons();
        
        return Inertia::render('Admin/Institutions/Classrooms/Schedule/Curriculum/Index', [
            'institution' => $institution,
            'classroom' => $classroom,
            'schedule' => $schedule,
            'weeks' => $schedule->getWeeks(),
            'uniqueLessons' => $uniqueLessons,
            'curriculums' => Inertia::lazy(fn () => $schedule->curriculums()
                ->with(['topics.lesson'])
                ->orderBy('week_number')
                ->get()),
            'topics' => Inertia::defer(fn () => Topic::where('is_active', true)
                ->whereIn('lesson_id', collect($uniqueLessons)->pluck('id'))
                ->orderBy('order')
                ->get(['id', 'name', 'code', 'grade', 'lesson_id'])),
            'forCopy' => Inertia::lazy(fn () => $institution->getScheduleCurriculumsForCopy())
        ]);
    }

    public function store(Request $request, Institution $institution, InstitutionClassroom $classroom, InstitutionClassroomSchedule $schedule)
    {
        try {
            // Diğer validasyon kuralları
            $validator = \Illuminate\Support\Facades\Validator::make($request->all(), [
                'week_number' => [
                    'required',
                    'integer',
                    'min:1',
                    function ($attribute, $value, $fail) use ($schedule) {
                        if ($schedule->curriculums()->where('week_number', $value)->exists()) {
                            $fail('Bu hafta için müfredat zaten tanımlanmış.');
                        }
                    },
                ],
                'topics' => 'present|array',
                'topics.*.lesson_id' => 'required|exists:lessons,id',
                'topics.*.topic_ids' => 'required|array|min:1',
                'topics.*.topic_ids.*' => 'required|integer|exists:topics,id'
            ], [
                'week_number.required' => 'Hafta numarası zorunludur.',
                'week_number.integer' => 'Hafta numarası tam sayı olmalıdır.',
                'week_number.min' => 'Hafta numarası en az 1 olmalıdır.',
                'topics.required' => 'En az bir konu seçilmelidir.',
                'topics.array' => 'Konular listesi geçerli değil.',
                'topics.*.lesson_id.required' => 'Ders seçimi zorunludur.',
                'topics.*.lesson_id.exists' => 'Seçilen ders geçerli değil.',
                'topics.*.topic_ids.required' => 'Konu seçimi zorunludur.',
                'topics.*.topic_ids.array' => 'Konular listesi geçerli değil.',
                'topics.*.topic_ids.min' => 'En az bir konu seçilmelidir.',
                'topics.*.topic_ids.*.exists' => 'Seçilen konulardan bazıları geçerli değil.'
            ]);

            $validated = $validator->validated();

            DB::beginTransaction();

            $curriculum = $schedule->curriculums()->create([
                'week_number' => $validated['week_number']
            ]);
            $topics = collect($validated['topics'])->filter(function ($topic) {
                return !empty($topic['topic_ids']);
            })->values()->all();
            foreach ($topics as $topic) {
                $curriculum->topics()->create([
                    'lesson_id' => $topic['lesson_id'],
                    'topic_ids' => $topic['topic_ids']
                ]);
            }

            DB::commit();

            return back()->with('success', 'Haftalık müfredat başarıyla oluşturuldu.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Müfredat oluşturulurken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function update(Request $request, Institution $institution, InstitutionClassroom $classroom, InstitutionClassroomSchedule $schedule, InstitutionClassroomCurriculum $curriculum)
    {
        try {
            // Validasyon kuralları
            $validator = \Illuminate\Support\Facades\Validator::make($request->all(), [
                'topics' => 'present|array',
                'topics.*.lesson_id' => 'required|exists:lessons,id',
                'topics.*.topic_ids' => 'required|array|min:1',
                'topics.*.topic_ids.*' => 'required|integer|exists:topics,id'
            ], [
                'topics.required' => 'En az bir konu seçilmelidir.',
                'topics.array' => 'Konular listesi geçerli değil.',
                'topics.*.lesson_id.required' => 'Ders seçimi zorunludur.',
                'topics.*.lesson_id.exists' => 'Seçilen ders geçerli değil.',
                'topics.*.topic_ids.required' => 'Konu seçimi zorunludur.',
                'topics.*.topic_ids.array' => 'Konular listesi geçerli değil.',
                'topics.*.topic_ids.min' => 'En az bir konu seçilmelidir.',
                'topics.*.topic_ids.*.exists' => 'Seçilen konulardan bazıları geçerli değil.'
            ]);

            $validated = $validator->validated();

            DB::beginTransaction();

            // Mevcut konuları silelim
            $curriculum->topics()->delete();

            // Yeni konuları ekleyelim
            $topics = collect($validated['topics'])->filter(function ($topic) {
                return !empty($topic['topic_ids']);
            })->values()->all();

            foreach ($topics as $topic) {
                $curriculum->topics()->create([
                    'lesson_id' => $topic['lesson_id'],
                    'topic_ids' => $topic['topic_ids']
                ]);
            }

            DB::commit();

            return back()->with('success', $curriculum->week_number.'. haftaya ait müfredat başarıyla güncellendi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Müfredat güncellenirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function copyCurriculum(Request $request, Institution $institution, InstitutionClassroom $classroom, InstitutionClassroomSchedule $schedule)
    {
        try {
            $validated = $request->validate([
                'source_schedule_id' => [
                    'required',
                    'exists:institution_classroom_schedules,id',
                    function ($attribute, $value, $fail) use ($schedule) {
                        $sourceSchedule = InstitutionClassroomSchedule::find($value);
                        if ($sourceSchedule->academic_period_id !== $schedule->academic_period_id) {
                            $fail('Kaynak program aynı akademik döneme ait olmalıdır.');
                        }
                    },
                ]
            ], [
                'source_schedule_id.required' => 'Kaynak program seçimi zorunludur.',
                'source_schedule_id.exists' => 'Seçilen kaynak program geçerli değil.'
            ]);

            DB::beginTransaction();

            $sourceSchedule = InstitutionClassroomSchedule::findOrFail($validated['source_schedule_id']);

            // Önce mevcut müfredatı temizleyelim
            $schedule->curriculums()->delete();

            // Kaynak programın müfredatını kopyalayalım
            foreach ($sourceSchedule->curriculums()->with('topics')->get() as $sourceCurriculum) {
                $newCurriculum = $schedule->curriculums()->create([
                    'week_number' => $sourceCurriculum->week_number
                ]);

                foreach ($sourceCurriculum->topics as $topic) {
                    $newCurriculum->topics()->create([
                        'lesson_id' => $topic->lesson_id,
                        'topic_ids' => $topic->topic_ids
                    ]);
                }
            }

            DB::commit();

            return back()->with('success', 'Müfredat başarıyla kopyalandı.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Müfredat kopyalanırken bir hata oluştu: ' . $e->getMessage());
        }
    }
    public function destroy(Institution $institution, InstitutionClassroom $classroom, InstitutionClassroomSchedule $schedule, InstitutionClassroomCurriculum $curriculum)
    {
        try {
            $weekNumber = $curriculum->week_number;
            $curriculum->delete();
            return back()->with('success', $weekNumber.' haftasına ait müfredat başarıyla silindi');
        } catch (\Exception $e) {
            return back()->with('error', 'Müfredat silinirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function export(Institution $institution, InstitutionClassroom $classroom, InstitutionClassroomSchedule $schedule)
    {
        $curriculums = $schedule->curriculums()
            ->with(['topics.lesson'])
            ->orderBy('week_number')
            ->get();

        $export = new CurriculumExport($curriculums);
        
        $filename = sprintf(
            '%s_%s_%s_mufredat.xlsx',
            $classroom->name,
            str_replace(' ', '-', str_replace(' - ', '-', $schedule->academicPeriod->name)),
            $export->getUniqueCode()
        );

        return Excel::download($export, $filename);
    }
} 