<?php

namespace App\Http\Controllers\Admin\Institution\Classroom;

use App\Http\Controllers\Controller;
use App\Models\Institution;
use App\Models\InstitutionClassroom;
use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class StudentController extends Controller
{
    public function __construct()
    {
        $this->middleware(['auth', 'role:admin']);
    }

    public function index(Institution $institution, InstitutionClassroom $classroom)
    {
        return Inertia::render('Admin/Institutions/Classrooms/Students/Index', [
            'institution' => $institution->only('id', 'name'),
            'classroom' => [
                'id' => $classroom->id,
                'name' => $classroom->name,
                'code' => $classroom->code,
                'capacity' => $classroom->capacity,
            ],
            'student_count' => $classroom->students()->count(),
            'classroom_students' => Inertia::defer(fn () => $classroom->students()
                ->get()
                ->map(fn ($student) => [
                    'id' => $student->id,
                    'name' => $student->name,
                    'email' => $student->email,
                    'grade' => $student->grade,
                    'created_at' => $student->created_at->format('d.m.Y'),
                ])),
            'available_students' => Inertia::defer(fn () => $institution->students()
                ->whereDoesntHave('classrooms')
                ->where('is_active', true)
                ->get()
                ->map(fn ($student) => [
                    'id' => $student->id,
                    'name' => $student->name,
                    'email' => $student->email,
                ])),
        ]);
    }
    

    public function store(Request $request, Institution $institution, InstitutionClassroom $classroom)
    {
        $validated = $request->validate([
            'student_ids' => ['required', 'array'],
            'student_ids.*' => [
                'required',
                'exists:students,id',
                function ($attribute, $value, $fail) {
                    $student = Student::find($value);
                    if (!$student) {
                        $fail('Geçersiz öğrenci.');
                        return;
                    }

                    if (!$student->is_active) {
                        $fail('Pasif öğrenci eklenemez.');
                        return;
                    }

                    if ($student->classrooms()->exists()) {
                        $fail('Öğrenci zaten bir sınıfa kayıtlı.');
                        return;
                    }
                },
            ],
        ]);

        // Kapasite kontrolü
        $currentCount = $classroom->students()->count();
        $newCount = count($validated['student_ids']);

        if ($currentCount + $newCount > $classroom->capacity) {
            throw ValidationException::withMessages([
                'student_ids' => 'Sınıf kapasitesi aşılamaz. Mevcut: ' . $currentCount . ', Eklenecek: ' . $newCount . ', Kapasite: ' . $classroom->capacity,
            ]);
        }

        $classroom->students()->attach($validated['student_ids']);

        return back()->with('success', 'Öğrenciler başarıyla eklendi.');
    }

    public function destroy(Institution $institution, InstitutionClassroom $classroom, Student $student)
    {
        $classroom->students()->detach($student->id);

        return back()->with('success', 'Öğrenci başarıyla çıkarıldı.');
    }
}