<?php

namespace App\Http\Controllers\Admin\Institution;

use App\Http\Controllers\Controller;
use App\Models\Institution;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;
use App\Services\NotificationService;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\Rule;
use Illuminate\Http\Request;

class HomeController extends Controller 
{
    protected $notificationService;

    protected $validationMessages = [
        'name.required' => 'Kurum adı zorunludur.',
        'name.string' => 'Kurum adı metin olmalıdır.',
        'name.max' => 'Kurum adı en fazla 255 karakter olabilir.',
        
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
        
        'institution_code.size' => 'Kurum kodu 11 karakter olmalıdır.',
        'institution_code.unique' => 'Bu kurum kodu zaten kullanılmaktadır.',
        
        'tax_number.required' => 'Vergi numarası zorunludur.',
        'tax_number.string' => 'Vergi numarası metin olmalıdır.',
        
        'tax_office.required' => 'Vergi dairesi zorunludur.',
        'tax_office.string' => 'Vergi dairesi metin olmalıdır.',
        
        'website.url' => 'Geçerli bir website adresi giriniz.',
        
        'is_active.required' => 'Aktiflik durumu zorunludur.',
        'is_active.boolean' => 'Aktiflik durumu geçerli değil.'
    ];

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

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email', 
                'max:255',
                Rule::unique('users')->ignore(optional($this->institution)->user_id)
            ],
            'password' => ['required', Password::defaults()],
            'phone' => ['required', 'string', 'max:20'],
            'address' => ['required', 'string', 'max:500'],
            'tax_number' => ['nullable', 'string', 'max:20'],
            'tax_office' => ['nullable', 'string', 'max:255'],
            'website' => ['nullable', 'url', 'max:255'],
            'institution_code' => ['nullable', 'string', 'size:11', Rule::unique('institutions')],
            'is_active' => ['boolean']
        ], $this->validationMessages);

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
                $validated,
                ['user_id' => $user->id]
            ));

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

    public function update(Request $request, Institution $institution)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email', 
                'max:255',
                Rule::unique('users')->ignore($institution->user_id)
            ],
            'password' => ['nullable', Password::defaults()],
            'phone' => ['required', 'string', 'max:20'],
            'address' => ['required', 'string', 'max:500'],
            'tax_number' => ['nullable', 'string', 'max:20'],
            'tax_office' => ['nullable', 'string', 'max:255'],
            'website' => ['nullable', 'url', 'max:255'],
            'institution_code' => ['nullable', 'string', 'size:11', Rule::unique('institutions')->ignore($institution->id)],
            'is_active' => ['boolean']
        ], $this->validationMessages);

        try {
            DB::beginTransaction();

            $oldStatus = $institution->is_active;
            $statusChanged = $oldStatus != $request->is_active;

            // Kurum bilgilerini güncelle
            $institution->update($validated);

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

            DB::commit();

            return redirect()->route('admin.institutions.index')
                ->with('success', 'Kurum başarıyla güncellendi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Kurum güncellenirken bir hata oluştu.'.$e->getMessage());
        }
    }

    public function destroy(Institution $institution)
    {
        try {
            DB::beginTransaction();

            // Kurumun bilgilerini sakla
            $institutionName = $institution->name;
            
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
            'calendarEvents' => Inertia::lazy(fn () => $institution->getCalendarEvents()),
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