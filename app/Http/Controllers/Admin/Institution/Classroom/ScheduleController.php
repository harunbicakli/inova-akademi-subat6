<?php

namespace App\Http\Controllers\Admin\Institution\Classroom;

use App\Http\Controllers\Controller;
use App\Models\Institution;
use App\Models\InstitutionClassroom;
use App\Models\InstitutionClassroomSchedule;
use App\Models\Lesson;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ScheduleController extends Controller
{
    public function index(Institution $institution, InstitutionClassroom $classroom)
    {
        return Inertia::render('Admin/Institutions/Classrooms/Schedule/Index', [
            'institution' => $institution,
            'classroom' => $classroom,
            'schedules' => Inertia::lazy(fn () => $classroom->schedules()
                ->with(['academicPeriod', 'slots.lesson', 'slots.teacher', 'slots.daySlot'])
                ->get())
        ]);
    }

    public function create(Institution $institution, InstitutionClassroom $classroom)
    {
        return Inertia::render('Admin/Institutions/Classrooms/Schedule/Create', [
            'institution' => $institution,
            'classroom' => $classroom,
            'academicPeriods' => Inertia::lazy(fn () => $institution->academicPeriods()->active()->get()),
            'workingDays' => Inertia::lazy(fn () => $institution->workingDays()->with('daySlots')->get()),
            'teachers' => Inertia::lazy(fn () => $institution->teachers()->active()->get()),
            'lessons' => Inertia::lazy(fn () => $classroom->grade ? $classroom->grade->lessons : [])
        ]);
    }

    public function store(Request $request, Institution $institution, InstitutionClassroom $classroom)
    {
        try {
            $validated = $request->validate([
                'academic_period_id' => 'required|exists:institution_academic_periods,id',
            ], [
                'academic_period_id.required' => 'Akademik dönem seçimi zorunludur.',
                'academic_period_id.exists' => 'Seçilen akademik dönem geçerli değil.'
            ]);

            DB::beginTransaction();
            $classroom->schedules()->update(['is_active' => false]);
            $schedule = $classroom->schedules()->create([
                'institution_id' => $institution->id,
                'academic_period_id' => $validated['academic_period_id'],
                'is_active' => true
            ]);

            DB::commit();

            return redirect()
                ->route('admin.institutions.classrooms.schedules.show', [
                    'institution' => $institution,
                    'classroom' => $classroom,
                    'schedule' => $schedule
                ])
                ->with('success', 'Ders programı başarıyla oluşturuldu.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Ders programı oluşturulurken bir hata oluştu: ' . $e->getMessage());
        }
    }
 
    public function show(Institution $institution, InstitutionClassroom $classroom, InstitutionClassroomSchedule $schedule)
    {
        return Inertia::render('Admin/Institutions/Classrooms/Schedule/Show', [
            'institution' => $institution,
            'classroom' => $classroom,
            'schedule' => $schedule->load(['academicPeriod', 'slots.lesson', 'slots.teacher', 'slots.daySlot']),
            'workingDays' => Inertia::lazy(fn () => $institution->workingDays()->with('lessonSlots')->get()),
            'curriculums' => Inertia::lazy(fn () => $schedule->getCurriculumCalendar()),
        ]);
    }

    public function destroy(Institution $institution, InstitutionClassroom $classroom, InstitutionClassroomSchedule $schedule)
    {
        try {
            DB::beginTransaction();

            $schedule->delete();

            DB::commit();

            return redirect()
                ->route('admin.institutions.classrooms.schedules.index', [
                    'institution' => $institution,
                    'classroom' => $classroom
                ])
                ->with('success', 'Ders programı başarıyla silindi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Ders programı silinirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function updateStatus(Request $request, Institution $institution, InstitutionClassroom $classroom, InstitutionClassroomSchedule $schedule)
    {
        // Diğerlerini pasif yap
        try {
            $newStatus = $request->is_active;
            DB::beginTransaction();
            $schedule->update(['is_active' => $newStatus]);
            if($newStatus) {
                $classroom->schedules()->where('id', '!=', $schedule->id)->update(['is_active' => false]);
            }
            DB::commit();
            return back()->with('success', 'Ders programı durumu başarıyla güncellendi.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Ders programı durumu güncellenirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function destroyCurriculums(Institution $institution, InstitutionClassroom $classroom, InstitutionClassroomSchedule $schedule)
    {
        try {
            $schedule->curriculums()->delete();
            return back()->with('success', 'Müfredat kayıtları başarıyla silindi.');
        } catch (\Exception $e) {
            return back()->with('error', 'Müfredat kayıtları silinirken bir hata oluştu: ' . $e->getMessage());
        }
    }
} 