<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\InstitutionRequest;
use App\Models\Institution;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;
use App\Services\NotificationService;

class InstitutionController extends Controller 
{
    protected $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
        $this->middleware(['auth', 'role:admin']);
    }

    public function index(): Response
    {
        return Inertia::render('Admin/Institutions/Index', [
            'institutions' => Inertia::defer(fn () => Institution::with('user')->get())
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Institutions/Create');
    }

    public function store(InstitutionRequest $request)
    {
        try {
            DB::beginTransaction();

            // Kullanıcı oluştur
            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'role' => User::ROLE_INSTITUTION_MANAGER
            ]);

            // Kurum oluştur
            $institution = Institution::create(array_merge(
                $request->validated(),
                ['user_id' => $user->id]
            ));

            // Sistem yöneticilerine bildirim gönder
            $this->notificationService->sendToAdmins(
                'Yeni Kurum Kaydı',
                "{$institution->name} isimli kurum sisteme eklenmiştir.",
                NotificationService::TYPE_INFO,
                ['institution_id' => $institution->id]
                // TODO: Route eklenecek
            );

            // Kuruma bildirim gönder
            $this->notificationService->send(
                $user->id,
                'Hoş Geldiniz',
                "Kurumunuz {$institution->name} başarıyla sisteme eklenmiştir.",
                NotificationService::TYPE_INFO,
                ['institution_id' => $institution->id]
                // TODO: Route eklenecek
            );

            DB::commit();

            return redirect()->route('admin.institutions.index')
                ->with('success', 'Kurum başarıyla oluşturuldu.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Kurum oluşturulurken bir hata oluştu.');
        }
    }

    public function edit(Institution $institution): Response
    {
        return Inertia::render('Admin/Institutions/Edit', [
            'institution' => $institution->load('user')
        ]);
    }

    public function update(InstitutionRequest $request, Institution $institution)
    {
        try {
            DB::beginTransaction();

            $oldStatus = $institution->is_active;
            $statusChanged = $oldStatus != $request->is_active;

            // Kurum bilgilerini güncelle
            $institution->update($request->validated());

            // Kullanıcı bilgilerini güncelle
            $institution->user->update([
                'name' => $request->name,
                'email' => $request->email
            ]);

            // Şifre değişikliği varsa
            if ($request->filled('password')) {
                $institution->user->update([
                    'password' => Hash::make($request->password)
                ]);
            }

            // Durum değişikliği bildirimi
            if ($statusChanged) {
                $status = $request->is_active ? 'aktif' : 'pasif';
                
                // Kuruma bildirim gönder
                $this->notificationService->send(
                    $institution->user->id,
                    'Hesap Durumu Değişti',
                    "Kurumunuzun hesabı {$status} duruma getirilmiştir.",
                    NotificationService::TYPE_INFO,
                    ['institution_id' => $institution->id]
                    // TODO: Route eklenecek
                );

                // Sistem yöneticilerine bildirim gönder
                $this->notificationService->sendToAdmins(
                    'Kurum Durumu Değişti',
                    "{$institution->name} isimli kurumun hesabı {$status} duruma getirilmiştir.",
                    NotificationService::TYPE_INFO,
                    ['institution_id' => $institution->id]
                    // TODO: Route eklenecek
                );

                // Eğer kurum pasif yapıldıysa, bağlı öğretmenlere bildirim gönder
                if (!$request->is_active) {
                    $activeTeachers = $institution->institutionTeachers()
                        ->where('is_active', true)
                        ->with('teacher.user')
                        ->get();

                    foreach ($activeTeachers as $institutionTeacher) {
                        $this->notificationService->send(
                            $institutionTeacher->teacher->user->id,
                            'Kurum Durumu Değişti',
                            "{$institution->name} isimli kurum pasif duruma getirilmiştir.",
                            NotificationService::TYPE_INFO,
                            ['institution_id' => $institution->id]
                            // TODO: Route eklenecek
                        );
                    }
                }
            }

            DB::commit();

            return redirect()->route('admin.institutions.index')
                ->with('success', 'Kurum başarıyla güncellendi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Kurum güncellenirken bir hata oluştu.');
        }
    }

    public function destroy(Institution $institution)
    {
        try {
            DB::beginTransaction();

            // Kurumun bilgilerini sakla
            $institutionName = $institution->name;
            
            // Aktif öğretmenlere bildirim gönder
            $activeTeachers = $institution->institutionTeachers()
                ->where('is_active', true)
                ->with('teacher.user')
                ->get();

            foreach ($activeTeachers as $institutionTeacher) {
                $this->notificationService->send(
                    $institutionTeacher->teacher->user->id,
                    'Kurum Silindi',
                    "{$institutionName} isimli kurum sistemden silinmiştir.",
                    NotificationService::TYPE_INFO,
                    []
                    // TODO: Route eklenecek
                );
            }

            // Aktif öğrencilere bildirim gönder
            $activeStudents = $institution->students()
                ->where('is_active', true)
                ->with('user')
                ->get();

            foreach ($activeStudents as $student) {
                $this->notificationService->send(
                    $student->user->id,
                    'Kurum Silindi',
                    "Bağlı olduğunuz {$institutionName} isimli kurum sistemden silinmiştir.",
                    NotificationService::TYPE_INFO,
                    []
                    // TODO: Route eklenecek
                );
            }

            // Sistem yöneticilerine bildirim gönder
            $this->notificationService->sendToAdmins(
                'Kurum Silindi',
                "{$institutionName} isimli kurum sistemden silinmiştir.",
                NotificationService::TYPE_INFO,
                []
                // TODO: Route eklenecek
            );

            // Önce kurumu sil
            $institution->delete();
            
            // Sonra kullanıcıyı sil
            $institution->user->delete();

            DB::commit();

            return redirect()->route('admin.institutions.index')
                ->with('success', 'Kurum başarıyla silindi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Kurum silinirken bir hata oluştu.');
        }
    }

    public function show(Institution $institution)
    {
        $institution->load(['user', 'institutionTeachers.teacher.user']);

        return Inertia::render('Admin/Institutions/Show', [
            'institution' => [
                'id' => $institution->id,
                'name' => $institution->name,
                'email' => $institution->email,
                'phone' => $institution->phone,
                'address' => $institution->address,
                'tax_number' => $institution->tax_number,
                'tax_office' => $institution->tax_office,
                'website' => $institution->website,
                'is_active' => $institution->is_active,
                'created_at' => $institution->created_at->format('d.m.Y'),
            ],
            'teachers' => Inertia::lazy(fn () => $institution->institutionTeachers
                ->take(10)
                ->map(function ($institutionTeacher) {
                    return [
                        'id' => $institutionTeacher->id,
                        'teacher' => [
                            'id' => $institutionTeacher->teacher->id,
                            'name' => $institutionTeacher->teacher->user->name,
                            'email' => $institutionTeacher->teacher->user->email,
                            'phone' => $institutionTeacher->teacher->phone,
                            'is_active' => $institutionTeacher->teacher->is_active,
                        ],
                        'pivot' => [
                            'is_active' => $institutionTeacher->is_active,
                            'notes' => $institutionTeacher->notes,
                            'created_at' => $institutionTeacher->created_at
                        ]
                    ];
                })),
            'students' => Inertia::lazy(fn () => $institution->students()
                ->with('user')
                ->select('students.id', 'students.phone', 'students.grade', 'students.is_active', 'students.user_id')
                ->take(20)
                ->get()
                ->map(function ($student) {
                    return [
                        'id' => $student->id,
                        'name' => $student->user->name,
                        'email' => $student->user->email,
                        'phone' => $student->phone,
                        'grade' => $student->grade,
                        'is_active' => $student->is_active
                    ];
                })
            ),
            'workingHours' => Inertia::lazy(fn () => [
                'workingDays' => $institution->workingDays()->with('slots')->get(),
                'dayNames' => [
                    1 => 'Pazartesi',
                    2 => 'Salı',
                    3 => 'Çarşamba',
                    4 => 'Perşembe',
                    5 => 'Cuma',
                    6 => 'Cumartesi',
                    7 => 'Pazar'
                ],
                'slotTypes' => [
                    'lesson' => 'Ders',
                    'break' => 'Teneffüs'
                ],
                'institutionId' => $institution->id
            ]),
            'academicPeriods' => Inertia::lazy(fn () => $institution->academicPeriods()->orderBy('start_date', 'desc')->get()),
            'calendarEvents' => Inertia::lazy(fn () => $institution->specialDays()
                ->orderBy('date', 'asc')
                ->get()
                ->map(function ($day) {
                    return [
                        'id' => $day->id,
                        'title' => $day->title,
                        'start' => $day->date,
                        'end' => $day->date,
                        'allDay' => true,
                        'backgroundColor' => $day->is_holiday ? '#ef4444' : '#3b82f6',
                        'borderColor' => $day->is_holiday ? '#dc2626' : '#2563eb',
                        'textColor' => '#ffffff',
                        'extendedProps' => [
                            'description' => $day->description,
                            'is_active' => $day->is_active,
                            'is_holiday' => $day->is_holiday,
                            'source' => $day->source
                        ]
                    ];
                })
            ),
            'classrooms' => Inertia::lazy(fn () => $institution->classrooms()
            ->with('teacher')
            ->get()->map(fn ($classroom) => [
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

    public function students(Institution $institution)
    {
        return Inertia::render('Admin/Institutions/Students', [
            'institution' => $institution,
            'students' => Inertia::defer(fn () => $institution->students()->with('institution')->get())
        ]);
    }
} 