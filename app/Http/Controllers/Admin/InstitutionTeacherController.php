<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Institution;
use App\Models\InstitutionTeacher;
use App\Models\Teacher;
use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use App\Services\NotificationService;

class InstitutionTeacherController extends Controller
{
    protected $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    // Öğretmen tarafından kurumları listele
    public function teacherInstitutions(Teacher $teacher)
    {
        $relationships = InstitutionTeacher::with('institution')
            ->where('teacher_id', $teacher->id)
            ->latest()
            ->get()
            ->map(function ($rel) {
                return [
                    'id' => $rel->id,
                    'institution' => [
                        'id' => $rel->institution->id,
                        'name' => $rel->institution->name,
                        'email' => $rel->institution->email,
                        'phone' => $rel->institution->phone
                    ],
                    'is_active' => $rel->is_active,
                    'notes' => $rel->notes,
                    'created_at' => $rel->created_at->format('d.m.Y H:i'),
                    'updated_at' => $rel->updated_at->format('d.m.Y H:i')
                ];
            });

        $availableInstitutions = Institution::whereDoesntHave('teachers', function ($query) use ($teacher) {
            $query->where('teacher_id', $teacher->id);
        })->get(['id', 'name']);

        return Inertia::render('Admin/Teachers/Institutions', [
            'teacher' => [
                'id' => $teacher->id,
                'name' => $teacher->user->name
            ],
            'relationships' => $relationships,
            'availableInstitutions' => $availableInstitutions
        ]);
    }

    // Kurum tarafından öğretmenleri listele
    public function institutionTeachers(Institution $institution)
    {
        $relationships = InstitutionTeacher::with('teacher.user')
            ->where('institution_id', $institution->id)
            ->latest()
            ->get()
            ->map(function ($rel) {
                return [
                    'id' => $rel->id,
                    'teacher' => [
                        'id' => $rel->teacher->id,
                        'name' => $rel->teacher->user->name,
                        'email' => $rel->teacher->user->email,
                        'phone' => $rel->teacher->phone
                    ],
                    'is_active' => $rel->is_active,
                    'notes' => $rel->notes,
                    'created_at' => $rel->created_at->format('d.m.Y H:i'),
                    'updated_at' => $rel->updated_at->format('d.m.Y H:i')
                ];
            });

        $availableTeachers = Teacher::with('user')
            ->whereDoesntHave('institutions', function ($query) use ($institution) {
                $query->where('institution_id', $institution->id);
            })
            ->get()
            ->map(function ($teacher) {
                return [
                    'id' => $teacher->id,
                    'name' => $teacher->user->name
                ];
            });

        return Inertia::render('Admin/Institutions/Teachers', [
            'institution' => [
                'id' => $institution->id,
                'name' => $institution->name
            ],
            'relationships' => $relationships,
            'availableTeachers' => $availableTeachers
        ]);
    }

    // Öğretmene kurum ekle
    public function addInstitutionToTeacher(Request $request, Teacher $teacher)
    {
        $request->validate([
            'institution_id' => [
                'required',
                'exists:institutions,id',
                function ($attribute, $value, $fail) use ($teacher) {
                    if (InstitutionTeacher::where('teacher_id', $teacher->id)
                        ->where('institution_id', $value)
                        ->exists()) {
                        $fail('Bu öğretmen zaten bu kurumda kayıtlı.');
                    }
                }
            ],
            'notes' => 'nullable|string'
        ]);

        try {
            DB::beginTransaction();

            $institution = Institution::findOrFail($request->institution_id);

            InstitutionTeacher::create([
                'teacher_id' => $teacher->id,
                'institution_id' => $request->institution_id,
                'notes' => $request->notes,
                'is_active' => true
            ]);

            // Öğretmene bildirim gönder
            $this->notificationService->send(
                $teacher->user->id,
                'Yeni Kurum Bağlantısı',
                "{$institution->name} kurumuna bağlantınız oluşturuldu.",
                NotificationService::TYPE_INFO,
                ['institution_id' => $institution->id]
                // TODO: Route eklenecek
            );

            // Kuruma bildirim gönder
            $this->notificationService->send(
                $institution->user->id,
                'Yeni Öğretmen Bağlantısı',
                "{$teacher->user->name} öğretmeni kurumunuza bağlandı.",
                NotificationService::TYPE_INFO,
                ['teacher_id' => $teacher->id]
                // TODO: Route eklenecek
            );

            DB::commit();
            return back()->with('success', 'Kurum bağlantısı başarıyla oluşturuldu.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Bir hata oluştu: ' . $e->getMessage());
        }
    }

    // Kuruma öğretmen ekle
    public function addTeacherToInstitution(Request $request, Institution $institution)
    {
        $request->validate([
            'teacher_id' => [
                'required',
                'exists:teachers,id',
                function ($attribute, $value, $fail) use ($institution) {
                    if (InstitutionTeacher::where('institution_id', $institution->id)
                        ->where('teacher_id', $value)
                        ->exists()) {
                        $fail('Bu öğretmen zaten bu kurumda kayıtlı.');
                    }
                }
            ],
            'notes' => 'nullable|string'
        ]);

        try {
            DB::beginTransaction();

            $teacher = Teacher::findOrFail($request->teacher_id);

            InstitutionTeacher::create([
                'institution_id' => $institution->id,
                'teacher_id' => $request->teacher_id,
                'notes' => $request->notes,
                'is_active' => true
            ]);

            // Öğretmene bildirim gönder
            $this->notificationService->send(
                $teacher->user->id,
                'Yeni Kurum Bağlantısı',
                "{$institution->name} kurumuna bağlantınız oluşturuldu.",
                NotificationService::TYPE_INFO,
                ['institution_id' => $institution->id]
                // TODO: Route eklenecek
            );

            // Kuruma bildirim gönder
            $this->notificationService->send(
                $institution->user->id,
                'Yeni Öğretmen Bağlantısı',
                "{$teacher->user->name} öğretmeni kurumunuza bağlandı.",
                NotificationService::TYPE_INFO,
                ['teacher_id' => $teacher->id]
                // TODO: Route eklenecek
            );

            DB::commit();
            return back()->with('success', 'Öğretmen bağlantısı başarıyla oluşturuldu.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Bir hata oluştu: ' . $e->getMessage());
        }
    }

    // Bağlantıyı güncelle (her iki taraf için ortak)
    public function updateConnection(Request $request, $institution, $connection)
    {
        $request->validate([
            'is_active' => 'required|boolean',
            'notes' => 'nullable|string'
        ]);

        try {
            $institutionTeacher = InstitutionTeacher::findOrFail($connection);
            $institutionTeacher->update($request->only(['is_active', 'notes']));
            return back()->with('success', 'Bağlantı başarıyla güncellendi.');
        } catch (\Exception $e) {
            return back()->with('error', 'Bir hata oluştu: ' . $e->getMessage());
        }
    }

    // Bağlantıyı sil (her iki taraf için ortak)
    public function removeConnection($institution, $connection)
    {
        try {
            DB::beginTransaction();

            $institutionTeacher = InstitutionTeacher::findOrFail($connection);
            $teacher = $institutionTeacher->teacher;
            $institution = $institutionTeacher->institution;
            
            // Eğer öğretmen mentör ise, bu kurumun öğrencileriyle olan mentörlük bağlantılarını sil
            if ($teacher->is_mentor) {
                $studentIds = Institution::find($institutionTeacher->institution_id)->students()
                    ->whereHas('mentorTeachers', function ($query) use ($institutionTeacher) {
                        $query->where('teachers.id', $institutionTeacher->teacher_id);
                    })
                    ->pluck('students.id');

                if ($studentIds->isNotEmpty()) {
                    $teacher->mentorStudents()->detach($studentIds);

                    // Öğrencilere bildirim gönder
                    foreach ($studentIds as $studentId) {
                        $student = Student::with('user')->find($studentId);
                        $this->notificationService->send(
                            $student->user->id,
                            'Mentör Öğretmen Bağlantısı Silindi',
                            "Mentör öğretmeniniz {$teacher->user->name} ile bağlantınız, öğretmenin {$institution->name} kurumundan ayrılması nedeniyle sonlandırılmıştır.",
                            NotificationService::TYPE_INFO,
                            [
                                'teacher_id' => $teacher->id,
                                'institution_id' => $institution->id
                            ]
                            // TODO: Route eklenecek
                        );
                    }
                }
            }

            $institutionTeacher->delete();
            
            // Öğretmene bildirim gönder
            $this->notificationService->send(
                $teacher->user->id,
                'Kurum Bağlantısı Silindi',
                "{$institution->name} kurumu ile bağlantınız sonlandırıldı.",
                NotificationService::TYPE_INFO,
                ['institution_id' => $institution->id]
                // TODO: Route eklenecek
            );

            // Kuruma bildirim gönder
            $this->notificationService->send(
                $institution->user->id,
                'Öğretmen Bağlantısı Silindi',
                "{$teacher->user->name} öğretmeni ile bağlantınız sonlandırıldı.",
                NotificationService::TYPE_INFO,
                ['teacher_id' => $teacher->id]
                // TODO: Route eklenecek
            );
            
            DB::commit();
            return back()->with('success', 'Bağlantı başarıyla silindi.');
            
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Bir hata oluştu: ' . $e->getMessage());
        }
    }
} 