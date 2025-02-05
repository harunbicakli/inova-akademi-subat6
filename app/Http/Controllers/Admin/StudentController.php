<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\User;
use App\Models\Institution;
use App\Models\Teacher;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use App\Services\NotificationService;

class StudentController extends Controller
{
    protected $notificationService;

    protected $validationMessages = [
        'name.required' => 'Ad soyad alanı zorunludur.',
        'name.string' => 'Ad soyad alanı metin olmalıdır.',
        'name.max' => 'Ad soyad alanı en fazla 255 karakter olabilir.',
        
        'email.required' => 'E-posta alanı zorunludur.',
        'email.string' => 'E-posta alanı metin olmalıdır.',
        'email.email' => 'Geçerli bir e-posta adresi giriniz.',
        'email.max' => 'E-posta alanı en fazla 255 karakter olabilir.',
        'email.unique' => 'Bu e-posta adresi zaten kullanılmaktadır.',
        
        'password.required' => 'Şifre alanı zorunludur.',
        'password.string' => 'Şifre alanı metin olmalıdır.',
        'password.min' => 'Şifre en az 8 karakter olmalıdır.',
        
        'phone.required' => 'Telefon alanı zorunludur.',
        'phone.string' => 'Telefon alanı metin olmalıdır.',
        
        'institution_id.required' => 'Kurum seçimi zorunludur.',
        'institution_id.exists' => 'Seçilen kurum bulunamadı.',
        
        'student_number.size' => 'Öğrenci numarası 11 karakter olmalıdır.',
        'student_number.unique' => 'Bu öğrenci numarası zaten kullanılmaktadır.',
        
        'identity_number.required' => 'TC kimlik numarası zorunludur.',
        'identity_number.string' => 'TC kimlik numarası metin olmalıdır.',
        'identity_number.size' => 'TC kimlik numarası 11 karakter olmalıdır.',
        'identity_number.unique' => 'Bu TC kimlik numarası zaten kullanılmaktadır.',
        
        'grade.required' => 'Sınıf seçimi zorunludur.',
        'grade.integer' => 'Sınıf sayısal bir değer olmalıdır.',
        'grade.min' => 'Sınıf en az 1 olabilir.',
        'grade.max' => 'Sınıf en fazla 12 olabilir.',
        
        'is_active.required' => 'Aktiflik durumu zorunludur.',
        'is_active.boolean' => 'Aktiflik durumu geçerli değil.',
        
        'mentor_teacher_id.exists' => 'Seçilen mentör öğretmen bulunamadı.'
    ];

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    public function index()
    {
        $students = Student::with(['user', 'institution'])
            ->latest()
            ->get()
            ->map(function ($student) {
                return [
                    'id' => $student->id,
                    'name' => $student->user->name,
                    'email' => $student->user->email,
                    'phone' => $student->phone,
                    'student_number' => $student->student_number,
                    'institution' => [
                        'id' => $student->institution->id,
                        'name' => $student->institution->name
                    ],
                    'grade' => $student->grade,
                    'is_active' => $student->is_active,
                    'created_at' => $student->created_at->format('d.m.Y H:i')
                ];
            });

        return Inertia::render('Admin/Students/Index', [
            'students' => $students
        ]);
    }

    public function create()
    {
        $institutions = Institution::select('id', 'name')->get();
        $availableMentorTeachers = collect(); // Başlangıçta boş koleksiyon

        return Inertia::render('Admin/Students/Create', [
            'institutions' => $institutions,
            'availableMentorTeachers' => $availableMentorTeachers
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'phone' => 'required|string',
            'institution_id' => 'required|exists:institutions,id',
            'student_number' => 'nullable|string|size:11|unique:students,student_number',
            'identity_number' => 'required|string|size:11|unique:students',
            'grade' => 'required|integer|min:1|max:12',
            'address' => 'nullable|string',
            'mentor_teacher_id' => 'nullable|exists:teachers,id'
        ], $this->validationMessages);

        try {
            DB::beginTransaction();

            // Create user
            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'role' => 'student'
            ]);

            // Create student
            $student = Student::create([
                'user_id' => $user->id,
                'institution_id' => $request->institution_id,
                'student_number' => $request->student_number,
                'phone' => $request->phone,
                'identity_number' => $request->identity_number,
                'grade' => $request->grade,
                'address' => $request->address,
                'is_active' => true
            ]);

            $institution = Institution::find($request->institution_id);

            // Kuruma bildirim gönder
            $this->notificationService->send(
                $institution->user->id,
                'Yeni Öğrenci Eklendi',
                "{$student->user->name} isimli öğrenci kurumunuza eklenmiştir.",
                NotificationService::TYPE_INFO,
                ['student_id' => $student->id]
                // TODO: Route eklenecek
            );

            // Mentör öğretmen ataması
            if ($request->mentor_teacher_id) {
                $student->mentorTeachers()->attach($request->mentor_teacher_id);
                
                // Mentör öğretmene bildirim gönder
                $teacher = Teacher::with('user')->find($request->mentor_teacher_id);
                $this->notificationService->send(
                    $teacher->user->id,
                    'Yeni Mentör Öğrenci',
                    "{$student->user->name} isimli öğrenci size mentör öğrenci olarak eklenmiştir.",
                    NotificationService::TYPE_INFO,
                    ['student_id' => $student->id]
                    // TODO: Route eklenecek
                );
            }

            DB::commit();
            return redirect()->route('admin.students.index')->with('success', 'Öğrenci başarıyla oluşturuldu.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function show(Student $student)
    {
        $student->load(['user', 'institution', 'mentorTeachers']);

        return Inertia::render('Admin/Students/Show', [
            'student' => [
                'id' => $student->id,
                'name' => $student->user->name,
                'email' => $student->user->email,
                'phone' => $student->phone,
                'student_number' => $student->student_number,
                'institution' => [
                    'id' => $student->institution->id,
                    'name' => $student->institution->name
                ],
                'identity_number' => $student->identity_number,
                'grade' => $student->grade,
                'address' => $student->address,
                'is_active' => $student->is_active,
                'mentor_teacher' => $student->mentorTeachers->first(),
                'created_at' => $student->created_at->format('d.m.Y H:i'),
                'updated_at' => $student->updated_at->format('d.m.Y H:i')
            ]
        ]);
    }

    public function edit(Student $student)
    {
        $student->load('user');
        $institutions = Institution::select('id', 'name')->get();
        $availableMentorTeachers = $student->getAvailableMentorTeachers();
        $currentMentorTeacher = $student->mentorTeachers->first();

        return Inertia::render('Admin/Students/Edit', [
            'student' => [
                'id' => $student->id,
                'name' => $student->user->name,
                'email' => $student->user->email,
                'phone' => $student->phone,
                'student_number' => $student->student_number,
                'institution_id' => $student->institution_id,
                'identity_number' => $student->identity_number,
                'grade' => $student->grade,
                'address' => $student->address,
                'is_active' => $student->is_active
            ],
            'institutions' => $institutions,
            'availableMentorTeachers' => $availableMentorTeachers,
            'currentMentorTeacher' => $currentMentorTeacher
        ]);
    }

    public function update(Request $request, Student $student)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($student->user->id)],
            'password' => 'nullable|string|min:8',
            'phone' => 'required|string',
            'institution_id' => 'required|exists:institutions,id',
            'student_number' => ['nullable', 'string', 'size:11', Rule::unique('students')->ignore($student->id)],
            'identity_number' => ['required', 'string', 'size:11', Rule::unique('students')->ignore($student->id)],
            'grade' => 'required|integer|min:1|max:12',
            'address' => 'nullable|string',
            'is_active' => 'required|boolean',
            'mentor_teacher_id' => 'nullable|exists:teachers,id'
        ], $this->validationMessages);

        try {
            DB::beginTransaction();

            // Update user
            $user = $student->user;
            $user->update([
                'name' => $request->name,
                'email' => $request->email
            ]);

            if ($request->filled('password')) {
                $user->update([
                    'password' => Hash::make($request->password)
                ]);
            }

            // Kurum değişikliği kontrolü
            $oldInstitution = $student->institution;
            $newInstitution = Institution::find($request->institution_id);
            $institutionChanged = $student->institution_id != $request->institution_id;

            if ($institutionChanged) {
                // Eski kuruma bildirim gönder
                $this->notificationService->send(
                    $oldInstitution->user->id,
                    'Öğrenci Kurumdan Ayrıldı',
                    "{$student->user->name} isimli öğrenci artık kurumunuzda değil.",
                    NotificationService::TYPE_INFO,
                    ['student_id' => $student->id]
                    // TODO: Route eklenecek
                );

                // Yeni kuruma bildirim gönder
                $this->notificationService->send(
                    $newInstitution->user->id,
                    'Yeni Öğrenci Eklendi',
                    "{$student->user->name} isimli öğrenci kurumunuza eklenmiştir.",
                    NotificationService::TYPE_INFO,
                    ['student_id' => $student->id]
                    // TODO: Route eklenecek
                );
            }

            // Mentör öğretmen kontrolü
            $oldMentorTeacher = $student->mentorTeachers()->first();
            $mentorChanged = ($oldMentorTeacher && $oldMentorTeacher->id != $request->mentor_teacher_id) || 
                           (!$oldMentorTeacher && $request->mentor_teacher_id);

            // Kurum değişikliği varsa mentör öğretmen kontrolü yap
            if ($institutionChanged && $student->mentorTeachers()->exists()) {
                $mentorTeacher = $student->mentorTeachers()->first();
                
                // Yeni kurumda mentör öğretmenin bağlantısı var mı kontrol et
                $hasConnectionInNewInstitution = $mentorTeacher->institutions()
                    ->where('institutions.id', $request->institution_id)
                    ->where('institution_teachers.is_active', true)
                    ->exists();

                // Eğer yeni kurumda bağlantı yoksa mentörlük kaydını sil
                if (!$hasConnectionInNewInstitution) {
                    // Mentör öğretmene bildirim gönder
                    $this->notificationService->send(
                        $mentorTeacher->user->id,
                        'Mentör Öğrenci Bağlantısı Sonlandırıldı',
                        "Kurum değişikliği nedeniyle {$student->user->name} isimli öğrenci ile mentörlük bağlantınız sonlandırılmıştır.",
                        NotificationService::TYPE_INFO,
                        ['student_id' => $student->id]
                        // TODO: Route eklenecek
                    );

                    $student->mentorTeachers()->detach();
                }
            }

            // Update student
            $student->update([
                'institution_id' => $request->institution_id,
                'student_number' => $request->student_number,
                'phone' => $request->phone,
                'identity_number' => $request->identity_number,
                'grade' => $request->grade,
                'address' => $request->address,
                'is_active' => $request->is_active
            ]);

            // Mentör öğretmen güncellemesi
            if ($request->mentor_teacher_id) {
                if ($mentorChanged) {
                    // Eski mentör öğretmene bildirim gönder
                    if ($oldMentorTeacher) {
                        $this->notificationService->send(
                            $oldMentorTeacher->user->id,
                            'Mentör Öğrenci Bağlantısı Sonlandırıldı',
                            "{$student->user->name} isimli öğrenci ile mentörlük bağlantınız sonlandırılmıştır.",
                            NotificationService::TYPE_INFO,
                            ['student_id' => $student->id]
                            // TODO: Route eklenecek
                        );
                    }

                    // Yeni mentör öğretmene bildirim gönder
                    $newMentorTeacher = Teacher::with('user')->find($request->mentor_teacher_id);
                    $this->notificationService->send(
                        $newMentorTeacher->user->id,
                        'Yeni Mentör Öğrenci',
                        "{$student->user->name} isimli öğrenci size mentör öğrenci olarak atanmıştır.",
                        NotificationService::TYPE_INFO,
                        ['student_id' => $student->id]
                        // TODO: Route eklenecek
                    );
                }
                $student->mentorTeachers()->sync([$request->mentor_teacher_id]);
            } else if ($oldMentorTeacher) {
                // Mentör öğretmene bağlantının silindiğine dair bildirim gönder
                $this->notificationService->send(
                    $oldMentorTeacher->user->id,
                    'Mentör Öğrenci Bağlantısı Sonlandırıldı',
                    "{$student->user->name} isimli öğrenci ile mentörlük bağlantınız sonlandırılmıştır.",
                    NotificationService::TYPE_INFO,
                    ['student_id' => $student->id]
                    // TODO: Route eklenecek
                );
                $student->mentorTeachers()->detach();
            }

            DB::commit();
            return redirect()->route('admin.students.index')->with('success', 'Öğrenci başarıyla güncellendi.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function destroy(Student $student)
    {
        try {
            DB::beginTransaction();
            
            $institution = $student->institution;
            $mentorTeacher = $student->mentorTeachers()->first();
            $studentName = $student->user->name;

            // Delete user (this will cascade delete the student record)
            $student->user->delete();

            // Kuruma bildirim gönder
            $this->notificationService->send(
                $institution->user->id,
                'Öğrenci Silindi',
                "{$studentName} isimli öğrenci sistemden silinmiştir.",
                NotificationService::TYPE_INFO,
                ['institution_id' => $institution->id]
                // TODO: Route eklenecek
            );

            // Mentör öğretmene bildirim gönder
            if ($mentorTeacher) {
                $this->notificationService->send(
                    $mentorTeacher->user->id,
                    'Mentör Öğrenci Silindi',
                    "{$studentName} isimli mentör öğrenciniz sistemden silinmiştir.",
                    NotificationService::TYPE_INFO,
                    ['institution_id' => $institution->id]
                    // TODO: Route eklenecek
                );
            }
            
            DB::commit();
            return back()->with('success', 'Öğrenci başarıyla silindi.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Bir hata oluştu: ' . $e->getMessage());
        }
    }
} 