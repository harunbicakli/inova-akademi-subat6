<?php

namespace App\Http\Controllers\Admin\Institution\Classroom;

use App\Http\Controllers\Controller;
use App\Models\Institution;
use App\Models\InstitutionClassroom;
use App\Models\InstitutionTeacher;
use App\Models\Teacher;
use Illuminate\Http\Request;
use Inertia\Inertia;

class HomeController extends Controller
{
    public function __construct()
    {
        $this->middleware(['auth', 'role:admin']);
    }

    public function index(Institution $institution)
    {
        return Inertia::render('Admin/Institutions/Classrooms/Index', [
            'institution' => $institution->only('id', 'name'),
            'classrooms' => Inertia::defer(fn () => $institution->classrooms()
                ->with('teacher')
                ->get()
                ->map(fn ($classroom) => [
                    'id' => $classroom->id,
                    'name' => $classroom->name,
                    'code' => $classroom->code,
                    'capacity' => $classroom->capacity,
                    'teacher' => $classroom->teacher ? [
                        'id' => $classroom->teacher->id,
                        'name' => $classroom->teacher->name,
                    ] : null,
                    'student_count' => $classroom->students()->count(),
                    'is_active' => $classroom->is_active,
                    'created_at' => $classroom->created_at->format('d.m.Y'),
                ])),
        ]);
    }

    public function create(Institution $institution)
    {
        return Inertia::render('Admin/Institutions/Classrooms/Create', [
            'institution' => $institution->only('id', 'name'),
            'teachers' => $institution->teachers()
                ->wherePivot('is_active', true)
                ->get()
                ->map(fn ($teacher) => [
                    'id' => $teacher->id,
                    'name' => $teacher->name,
                ]),
        ]);
    }

    public function store(Request $request, Institution $institution)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:50|unique:institution_classrooms,code,NULL,id,institution_id,' . $institution->id,
            'description' => 'nullable|string',
            'capacity' => 'required|integer|min:0',
            'teacher_id' => [
                'nullable',
                'exists:teachers,id',
                function ($attribute, $value, $fail) use ($institution) {
                    if ($value) {
                        $teacher = Teacher::find($value);
                        if (!$teacher || !$institution->teachers()->where('teacher_id', $value)->wherePivot('is_active', true)->exists()) {
                            $fail('Geçersiz öğretmen seçimi.');
                        }
                    }
                },
            ],
            'is_active' => 'boolean',
        ]);

        $institution->classrooms()->create($validated);

        return redirect()
            ->route('admin.institutions.classrooms.index', $institution)
            ->with('success', 'Sınıf başarıyla oluşturuldu.');
    }

    public function show(Institution $institution, InstitutionClassroom $classroom)
    {
        return Inertia::render('Admin/Institutions/Classrooms/Show', [
            'institution' => $institution->only('id', 'name'),
            'classroom' => [
                'id' => $classroom->id,
                'name' => $classroom->name,
                'code' => $classroom->code,
                'description' => $classroom->description,
                'capacity' => $classroom->capacity,
                'teacher' => $classroom->teacher ? [
                    'id' => $classroom->teacher->id,
                    'name' => $classroom->teacher->name,
                ] : null,
                'is_active' => $classroom->is_active,
                'created_at' => $classroom->created_at->format('d.m.Y'),
            ],
            'student_count' => $classroom->students()->count(),
            'students' => Inertia::lazy(fn () => $classroom->students()
                ->get()
                ->map(fn ($student) => [
                    'id' => $student->id,
                    'name' => $student->name,
                    'email' => $student->email,
                    'grade' => $student->grade,
                    'created_at' => $student->created_at->format('d.m.Y'),
                ])),
            'schedule' => Inertia::lazy(fn () => $classroom->activeSchedule()),
            'workingDays' => Inertia::lazy(fn () => $institution->workingDays()->with('lessonSlots')->get()),
            'curriculums' => Inertia::lazy(fn () => $classroom->activeScheduleCurriculums()),
            'announcements' => Inertia::lazy(fn () => $classroom->announcements()
            ->with(['attachments', 'createdBy'])
            ->withCount(['attachments', 'readers'])
            ->orderByDesc('created_at')
            ->get()
            ->map(function ($announcement) {
                return [
                    'id' => $announcement->id,
                    'title' => $announcement->title,
                    'content' => $announcement->content,
                    'is_active' => $announcement->is_active,
                    'created_at' => $announcement->created_at,
                    'attachments_count' => $announcement->attachments_count,
                    'readers_count' => $announcement->readers_count,
                    'created_by' => [
                        'name' => $announcement->createdBy->name,
                    ],
                    'classroom_id' => $announcement->classroom_id,
                    'attachments' => $announcement->attachments->map(function ($attachment) {
                        return [
                            'id' => $attachment->id,
                            'title' => $attachment->title,
                            'type' => $attachment->type,
                            'url' => $attachment->url,
                            'mime_type' => $attachment->mime_type,
                            'size' => $attachment->size,
                            'download_url' => $attachment->download_url,
                        ];
                    }),
                ];
            })),
            'homeworks' => Inertia::lazy(fn () => $classroom->homeworks()
                ->with(['lesson', 'attachments'])
                ->latest()
                ->get()
                ->map(function ($homework) {
                    return [
                        'id' => $homework->id,
                        'title' => $homework->title,
                        'content' => $homework->content,
                        'is_active' => $homework->is_active,
                        'due_date' => $homework->due_date,
                        'lesson' => [
                            'id' => $homework->lesson->id,
                            'name' => $homework->lesson->name,
                        ],
                        'created_by' => [
                            'name' => $homework->createdBy->name,
                        ],
                        'attachments' => $homework->attachments->map(function ($attachment) {
                            return [
                                'id' => $attachment->id,
                                'type' => $attachment->type,
                                'title' => $attachment->title,
                                'path' => $attachment->path,
                                'mime_type' => $attachment->mime_type,
                                'size' => $attachment->size,
                            ];
                        }),
                        'created_at' => $homework->created_at,
                    ];
                })),
        ]);
    }

    public function edit(Institution $institution, InstitutionClassroom $classroom)
    {
        return Inertia::render('Admin/Institutions/Classrooms/Edit', [
            'institution' => $institution->only('id', 'name'),
            'classroom' => [
                'id' => $classroom->id,
                'name' => $classroom->name,
                'code' => $classroom->code,
                'description' => $classroom->description,
                'capacity' => $classroom->capacity,
                'teacher_id' => $classroom->teacher ? $classroom->teacher->id : null,
                'is_active' => $classroom->is_active,
            ],
            'teachers' => $institution->teachers()
                ->wherePivot('is_active', true)
                ->get()
                ->map(fn ($teacher) => [
                    'id' => $teacher->id,
                    'name' => $teacher->name,
                ]),
        ]);
    }

    public function update(Request $request, Institution $institution, InstitutionClassroom $classroom)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:50|unique:institution_classrooms,code,' . $classroom->id . ',id,institution_id,' . $institution->id,
            'description' => 'nullable|string',
            'capacity' => 'required|integer|min:0',
            'teacher_id' => [
                'nullable',
                'exists:teachers,id',
                function ($attribute, $value, $fail) use ($institution) {
                    if ($value) {
                        $teacher = Teacher::find($value);
                        if (!$teacher || !$institution->teachers()->where('teacher_id', $value)->wherePivot('is_active', true)->exists()) {
                            $fail('Geçersiz öğretmen seçimi.');
                        }
                    }
                },
            ],
            'is_active' => 'boolean',
        ]);

        $classroom->update($validated);

        return redirect()
            ->route('admin.institutions.classrooms.index', $institution)
            ->with('success', 'Sınıf başarıyla güncellendi.');
    }

    public function destroy(Institution $institution, InstitutionClassroom $classroom)
    {
        $classroom->delete();

        return redirect()
            ->route('admin.institutions.classrooms.index', $institution)
            ->with('success', 'Sınıf başarıyla silindi.');
    }
}
