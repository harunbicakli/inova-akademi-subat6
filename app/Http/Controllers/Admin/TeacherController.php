<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Teacher;
use App\Models\User;
use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use App\Services\NotificationService;
use App\Models\Institution;

class TeacherController extends Controller
{
    protected $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    public function index()
    {
        $teachers = Teacher::with('user')
            ->latest()
            ->get()
            ->map(function ($teacher) {
                $lessons = $teacher->lessons()->get();
                return [
                    'id' => $teacher->id,
                    'name' => $teacher->user->name,
                    'email' => $teacher->user->email,
                    'phone' => $teacher->phone,
                    'address' => $teacher->address,
                    'is_mentor' => $teacher->is_mentor,
                    'capacity' => $teacher->capacity,
                    'branch' => $lessons->pluck('name')->join(', '),
                    'branch_ids' => $teacher->branch,
                    'is_active' => $teacher->is_active,
                    'created_at' => $teacher->created_at
                ];
            });

        return Inertia::render('Admin/Teachers/Index', [
            'teachers' => $teachers
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Teachers/Create');
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'phone' => 'required|string|max:255',
            'address' => 'required|string',
            'is_mentor' => 'boolean',
            'capacity' => 'required|integer|min:1',
            'branch' => 'required|array|min:1',
            'branch.*' => 'exists:lessons,id',
            'is_active' => 'boolean'
        ], [
            'branch.required' => 'Lütfen en az bir ders seçin.',
            'branch.*.exists' => 'Seçilen ders bulunamadı.',
            'branch.*.integer' => 'Seçilen ders geçersiz bir değer.',
            'name.required' => 'Lütfen adınızı giriniz.',
            'name.string' => 'Adınız geçersiz bir değer.',
            'name.max' => 'Adınız en fazla 255 karakter olmalıdır.',
            'email.required' => 'Lütfen emailinizi giriniz.',
            'email.email' => 'Emailiniz geçersiz bir değer.',
            'email.unique' => 'Bu email zaten kullanılmış.',
            'password.required' => 'Lütfen şifrenizi giriniz.',
            'password.min' => 'Şifreniz en az 8 karakter olmalıdır.',
            'phone.required' => 'Lütfen telefon numaranızı giriniz.',
            'phone.string' => 'Telefon numaranız geçersiz bir değer.',
            'phone.max' => 'Telefon numaranız en fazla 255 karakter olmalıdır.',
            'address.required' => 'Lütfen adresinizi giriniz.',
            'address.string' => 'Adresiniz geçersiz bir değer.',
            'is_mentor.boolean' => 'Mentor seçeneği geçersiz bir değer.',
            'capacity.required' => 'Lütfen kapasitenizi giriniz.',
            'capacity.integer' => 'Kapasiteniz geçersiz bir değer.',
            'capacity.min' => 'Kapasiteniz en az 1 olmalıdır.',
        ]);

        try {
            DB::beginTransaction();

            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'role' => User::ROLE_TEACHER
            ]);

            $teacher = Teacher::create([
                'user_id' => $user->id,
                'phone' => $request->phone,
                'address' => $request->address,
                'is_mentor' => $request->is_mentor,
                'capacity' => $request->capacity,
                'branch' => $request->branch,
                'is_active' => $request->is_active
            ]);

            // Sistem yöneticilerine bildirim gönder
            $this->notificationService->sendToAdmins(
                'Yeni Öğretmen Kaydı',
                "{$teacher->user->name} isimli öğretmen sisteme eklenmiştir.",
                NotificationService::TYPE_INFO,
                ['teacher_id' => $teacher->id]
                // TODO: Route eklenecek
            );

            DB::commit();

            return redirect()->route('admin.teachers.index')
                ->with('success', 'Öğretmen başarıyla oluşturuldu.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function edit(Teacher $teacher)
    {
        $teacher->load('user');
        $lessons = $teacher->lessons()->get();

        return Inertia::render('Admin/Teachers/Edit', [
            'teacher' => [
                'id' => $teacher->id,
                'name' => $teacher->user->name,
                'email' => $teacher->user->email,
                'phone' => $teacher->phone,
                'address' => $teacher->address,
                'is_mentor' => $teacher->is_mentor,
                'capacity' => $teacher->capacity,
                'branch' => $lessons->pluck('name')->join(', '),
                'branch_ids' => $teacher->branch,
                'is_active' => $teacher->is_active
            ]
        ]);
    }

    public function update(Request $request, Teacher $teacher)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($teacher->user_id)],
            'password' => 'nullable|string|min:8',
            'phone' => 'required|string|max:255',
            'address' => 'required|string',
            'is_mentor' => 'boolean',
            'capacity' => 'required|integer|min:1',
            'branch' => 'required|array|min:1',
            'branch.*' => 'exists:lessons,id',
            'is_active' => 'boolean'
        ], [
            'branch.required' => 'Lütfen en az bir ders seçin.',
            'branch.array' => 'Dersler geçersiz bir formatta.',
            'branch.min' => 'Lütfen en az bir ders seçin.',
            'branch.*.exists' => 'Seçilen ders bulunamadı.',
            'name.required' => 'Lütfen adınızı giriniz.',
            'name.string' => 'Adınız geçersiz bir değer.',
            'name.max' => 'Adınız en fazla 255 karakter olmalıdır.',
            'email.required' => 'Lütfen emailinizi giriniz.',
            'email.email' => 'Emailiniz geçersiz bir değer.',
            'email.unique' => 'Bu email zaten kullanılmış.',
            'password.min' => 'Şifreniz en az 8 karakter olmalıdır.',
            'phone.required' => 'Lütfen telefon numaranızı giriniz.',
            'phone.string' => 'Telefon numaranız geçersiz bir değer.',
            'phone.max' => 'Telefon numaranız en fazla 255 karakter olmalıdır.',
            'address.required' => 'Lütfen adresinizi giriniz.',
            'address.string' => 'Adresiniz geçersiz bir değer.',
            'is_mentor.boolean' => 'Mentor seçeneği geçersiz bir değer.',
            'capacity.required' => 'Lütfen kapasitenizi giriniz.',
            'capacity.integer' => 'Kapasiteniz geçersiz bir değer.',
            'capacity.min' => 'Kapasiteniz en az 1 olmalıdır.',
        ]);

        try {
            DB::beginTransaction();

            $user = $teacher->user;
            $oldStatus = $teacher->is_active;
            $statusChanged = $oldStatus != $request->is_active;
            $mentorStatusChanged = $teacher->is_mentor != $request->is_mentor;

            $user->update([
                'name' => $request->name,
                'email' => $request->email
            ]);

            if ($request->filled('password')) {
                $user->update([
                    'password' => Hash::make($request->password)
                ]);
            }

            $teacher->update([
                'phone' => $request->phone,
                'address' => $request->address,
                'is_mentor' => $request->is_mentor,
                'capacity' => $request->capacity,
                'branch' => $request->branch,
                'is_active' => $request->is_active
            ]);

            // Durum değişikliği bildirimi
            if ($statusChanged) {
                $status = $request->is_active ? 'aktif' : 'pasif';
                // Öğretmene bildirim gönder
                $this->notificationService->send(
                    $teacher->user->id,
                    'Hesap Durumu Değişti',
                    "Hesabınız {$status} duruma getirilmiştir.",
                    NotificationService::TYPE_INFO,
                    ['teacher_id' => $teacher->id]
                    // TODO: Route eklenecek
                );

                // Sistem yöneticilerine bildirim gönder
                $this->notificationService->sendToAdmins(
                    'Öğretmen Durumu Değişti',
                    "{$teacher->user->name} isimli öğretmenin hesabı {$status} duruma getirilmiştir.",
                    NotificationService::TYPE_INFO,
                    ['teacher_id' => $teacher->id]
                    // TODO: Route eklenecek
                );
            }

            // Mentörlük durumu değişikliği bildirimi
            if ($mentorStatusChanged) {
                $mentorStatus = $request->is_mentor ? 'mentör öğretmen olarak atanmıştır' : 'mentör öğretmen statüsü kaldırılmıştır';
                
                // Öğretmene bildirim gönder
                $this->notificationService->send(
                    $teacher->user->id,
                    'Mentörlük Durumu Değişti',
                    "Hesabınız {$mentorStatus}.",
                    NotificationService::TYPE_INFO,
                    ['teacher_id' => $teacher->id]
                    // TODO: Route eklenecek
                );

                // Sistem yöneticilerine bildirim gönder
                $this->notificationService->sendToAdmins(
                    'Öğretmen Mentörlük Durumu Değişti',
                    "{$teacher->user->name} isimli öğretmen {$mentorStatus}.",
                    NotificationService::TYPE_INFO,
                    ['teacher_id' => $teacher->id]
                    // TODO: Route eklenecek
                );
            }

            DB::commit();

            return redirect()->route('admin.teachers.index')
                ->with('success', 'Öğretmen başarıyla güncellendi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function destroy(Teacher $teacher)
    {
        try {
            DB::beginTransaction();

            // Öğretmenin bilgilerini sakla
            $teacherName = $teacher->user->name;
            $teacherInstitutions = $teacher->institutions()->pluck('institutions.id')->toArray();
            
            // Mentör öğrencileri varsa bildir
            if ($teacher->is_mentor) {
                $mentorStudents = $teacher->mentorStudents;
                foreach ($mentorStudents as $student) {
                    // Öğrenciye bildirim gönder
                    $this->notificationService->send(
                        $student->user->id,
                        'Mentör Öğretmen Silindi',
                        "Mentör öğretmeniniz {$teacherName} sistemden silinmiştir.",
                        NotificationService::TYPE_INFO,
                        ['student_id' => $student->id]
                        // TODO: Route eklenecek
                    );
                }
            }

            // Bağlı olduğu kurumlara bildirim gönder
            foreach ($teacherInstitutions as $institutionId) {
                $institution = Institution::find($institutionId);
                $this->notificationService->send(
                    $institution->user->id,
                    'Öğretmen Silindi',
                    "{$teacherName} isimli öğretmen sistemden silinmiştir.",
                    NotificationService::TYPE_INFO,
                    ['institution_id' => $institutionId]
                    // TODO: Route eklenecek
                );
            }

            // Sistem yöneticilerine bildirim gönder
            $this->notificationService->sendToAdmins(
                'Öğretmen Silindi',
                "{$teacherName} isimli öğretmen sistemden silinmiştir.",
                NotificationService::TYPE_INFO,
                []
                // TODO: Route eklenecek
            );

            $teacher->user->delete();
            $teacher->delete();

            DB::commit();

            return redirect()->route('admin.teachers.index')
                ->with('success', 'Öğretmen başarıyla silindi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function show(Teacher $teacher)
    {
        $teacher->load([
            'user',
            'institutions' => function ($query) {
                $query->where('institutions.is_active', true)
                    ->wherePivot('is_active', true)
                    ->withPivot(['created_at', 'is_active']);
            },
            'mentorStudents' => function ($query) {
                $query->join('users', 'students.user_id', '=', 'users.id')
                    ->select('students.*')
                    ->with('institution')
                    ->orderBy('users.name')
                    ->withPivot(['created_at']);
            }
        ]);

        // Manuel olarak dersleri yükle
        $lessons = $teacher->lessons()->get();
        $teacher->setAttribute('lessons', $lessons);
        return Inertia::render('Admin/Teachers/Show', [
            'teacher' => $teacher
        ]);
    }

    public function students(Teacher $teacher)
    {
        $teacher->load([
            'mentorStudents' => function ($query) {
                $query->join('users', 'students.user_id', '=', 'users.id')
                    ->select('students.*')
                    ->with('institution')
                    ->orderBy('users.name')
                    ->withPivot(['created_at']);
            }
        ]);

        $availableStudents = collect();
        if ($teacher->is_mentor && $teacher->mentorStudents->count() < $teacher->capacity) {
            $availableStudents = $teacher->institutions()
                ->where('institutions.is_active', true)
                ->wherePivot('is_active', true)
                ->with(['students' => function ($query) {
                    $query->join('users', 'students.user_id', '=', 'users.id')
                        ->select('students.*')
                        ->with('institution')
                        ->whereDoesntHave('mentorTeachers')
                        ->where('students.is_active', true)
                        ->orderBy('users.name');
                }])
                ->get()
                ->pluck('students')
                ->flatten();
        }

        return Inertia::render('Admin/Teachers/Students', [
            'teacher' => $teacher,
            'availableStudents' => $availableStudents
        ]);
    }

    public function storeStudent(Request $request, Teacher $teacher)
    {
        try {
            $validated = $request->validate([
                'student_ids' => ['required', 'array'],
                'student_ids.*' => ['required', 'exists:students,id']
            ]);

            if (!$teacher->is_mentor) {
                return back()->with('error', 'Bu öğretmen mentör değil.');
            }

            if ($teacher->mentorStudents->count() + count($request->student_ids) > $teacher->capacity) {
                return back()->with('error', 'Öğretmen kapasitesi aşıldı.');
            }
            if(count($request->student_ids) == 0) {
                return back()->with('error', 'Lütfen öğrenci seçiniz.');
            }

            DB::beginTransaction();
            
            $teacher->mentorStudents()->attach($validated['student_ids']);

            // Öğrencilere ve öğretmene bildirim gönder
            $students = Student::with('user')->whereIn('id', $validated['student_ids'])->get();
            
            // Öğretmene bildirim gönder
            if ($students->count() > 0) {
                $studentNames = $students->pluck('user.name')->join(', ');
                $this->notificationService->send(
                    $teacher->user->id,
                    'Yeni Mentör Öğrenciler',
                    "{$studentNames} isimli öğrenciler size mentör öğrenci olarak atanmıştır.",
                    NotificationService::TYPE_INFO,
                    ['teacher_id' => $teacher->id]
                    // TODO: Route eklenecek
                );
            }

            // Her öğrenciye bildirim gönder
            foreach ($students as $student) {
                $this->notificationService->send(
                    $student->user->id,
                    'Yeni Mentör Öğretmen',
                    "{$teacher->user->name} isimli öğretmen size mentör öğretmen olarak atanmıştır.",
                    NotificationService::TYPE_INFO,
                    ['student_id' => $student->id]
                    // TODO: Route eklenecek
                );
            }
            
            DB::commit();

            return back()->with('success', 'Öğrenciler başarıyla eklendi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Bir hata oluştu: ' . $e->getMessage())->withErrors(['message' => $e->getMessage()]);
        }
    }

    public function removeStudent(Teacher $teacher, Student $student)
    {
        try {
            if (!$teacher->mentorStudents->contains($student->id)) {
                return back()->with('error', 'Bu öğrenci bu öğretmenin mentörlüğünde değil.');
            }

            DB::beginTransaction();

            $teacher->mentorStudents()->detach($student->id);

            // Öğretmene bildirim gönder
            $this->notificationService->send(
                $teacher->user->id,
                'Mentör Öğrenci Bağlantısı Sonlandırıldı',
                "{$student->user->name} isimli öğrenci ile mentörlük bağlantınız sonlandırılmıştır.",
                NotificationService::TYPE_INFO,
                ['teacher_id' => $teacher->id]
                // TODO: Route eklenecek
            );

            // Öğrenciye bildirim gönder
            $this->notificationService->send(
                $student->user->id,
                'Mentör Öğretmen Bağlantısı Sonlandırıldı',
                "{$teacher->user->name} isimli öğretmen ile mentörlük bağlantınız sonlandırılmıştır.",
                NotificationService::TYPE_INFO,
                ['student_id' => $student->id]
                // TODO: Route eklenecek
            );

            DB::commit();

            return back()->with('success', 'Öğrenci bağlantısı kaldırıldı.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Bir hata oluştu: ' . $e->getMessage());
        }
    }
} 