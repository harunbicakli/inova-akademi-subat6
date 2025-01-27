<?php

namespace App\Http\Controllers\Admin\Institution\Classroom;

use App\Http\Controllers\Controller;
use App\Models\Institution;
use App\Models\InstitutionClassroom;
use App\Models\InstitutionClassroomSchedule;
use App\Models\InstitutionClassroomScheduleSlot;
use App\Models\Teacher;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ScheduleSlotController extends Controller
{
    public function index(Institution $institution, InstitutionClassroom $classroom, InstitutionClassroomSchedule $schedule)
    {
        return Inertia::render('Admin/Institutions/Classrooms/Schedule/Slots/Index', [
            'institution' => $institution,
            'classroom' => $classroom,
            'schedule' => $schedule->load(['academicPeriod', 'slots.lesson', 'slots.teacher', 'slots.daySlot']),
            'workingDays' => $institution->workingDays()->with('lessonSlots')->get(),
            'teachers' => $institution->teachers()->wherePivot('is_active', true)->get(),
            'lessons' => $classroom->grade ? $classroom->grade->lessons : []
        ]);
    }

    public function store(Request $request, Institution $institution, InstitutionClassroom $classroom, InstitutionClassroomSchedule $schedule)
    {
        try {
            $validated = $request->validate([
                'day_slot_id' => 'required|exists:institution_day_slots,id',
                'lesson_id' => 'required|exists:lessons,id',
                'teacher_id' => 'required|exists:teachers,id',
            ], [
                'day_slot_id.required' => 'Ders saati seçimi zorunludur.',
                'day_slot_id.exists' => 'Seçilen ders saati geçerli değil.',
                'lesson_id.required' => 'Ders seçimi zorunludur.',
                'lesson_id.exists' => 'Seçilen ders geçerli değil.',
                'teacher_id.required' => 'Öğretmen seçimi zorunludur.',
                'teacher_id.exists' => 'Seçilen öğretmen geçerli değil.',
            ]);

            // Slot çakışması kontrolü
            $existingSlot = $schedule->slots()
                ->where('day_slot_id', $validated['day_slot_id'])
                ->first();

            if ($existingSlot) {
                return back()->with('error', 'Bu ders saati için zaten bir ders atanmış.');
            }

            // Öğretmen müsaitlik kontrolü
            $teacherHasConflict = InstitutionClassroomScheduleSlot::query()
                ->whereHas('schedule', function ($query) use ($schedule) {
                    $query->where('academic_period_id', $schedule->academic_period_id);
                })
                ->where('day_slot_id', $validated['day_slot_id'])
                ->where('teacher_id', $validated['teacher_id'])
                ->exists();

            if ($teacherHasConflict) {
                return back()->with('error', 'Seçilen öğretmen bu saatte başka bir derste görevli.');
            }

            DB::beginTransaction();

            $schedule->slots()->create([
                'day_slot_id' => $validated['day_slot_id'],
                'lesson_id' => $validated['lesson_id'],
                'teacher_id' => $validated['teacher_id'],
            ]);

            DB::commit();

            return back()->with('success', 'Ders saati başarıyla eklendi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Ders saati eklenirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function destroy(Institution $institution, InstitutionClassroom $classroom, InstitutionClassroomSchedule $schedule, InstitutionClassroomScheduleSlot $slot)
    {
        try {
            DB::beginTransaction();

            $slot->delete();

            DB::commit();

            return back()->with('success', 'Ders saati başarıyla silindi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Ders saati silinirken bir hata oluştu: ' . $e->getMessage());
        }
    }
} 