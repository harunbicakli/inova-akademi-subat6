<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\Admin\InstitutionController;
use App\Http\Controllers\Admin\InstitutionLicenseController;
use App\Http\Controllers\Admin\TeacherController;
use App\Http\Controllers\Admin\LessonController;
use App\Http\Controllers\Admin\TopicController;
use App\Http\Controllers\Admin\InstitutionTeacherController;
use App\Http\Controllers\Admin\StudentController;
use App\Http\Controllers\Admin\InstitutionWorkingHourController;
use App\Http\Controllers\Admin\InstitutionTermController;
use App\Http\Controllers\Admin\InstitutionAcademicPeriodController;
use App\Http\Controllers\Admin\InstitutionSpecialDayController;
use App\Http\Controllers\Admin\InstitutionClassroomController;
use App\Http\Controllers\Admin\InstitutionClassroomStudentController;
use App\Http\Controllers\Admin\InstitutionClassroomScheduleController;
use App\Http\Controllers\Admin\InstitutionClassroomScheduleSlotController;
use App\Http\Controllers\Admin\InstitutionClassroomCurriculumController;
use App\Http\Controllers\Admin\ClassroomAnnouncementController;
use App\Http\Controllers\Admin\InstitutionClassroomAnnouncementController;
use App\Http\Controllers\Admin\InstitutionClassroomHomeworkController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Helpers\GoogleCalendarHelper;
use Carbon\Carbon;
use Illuminate\Support\Facades\Http;
use App\Http\Controllers\SystemController;
use App\Http\Controllers\FileController;
use Illuminate\Support\Facades\Storage;
use App\Http\Controllers\Admin\AdminController;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::middleware(['auth'])->group(function () {
    Route::get('/dashboard', function () {
        return Inertia::render('Dashboard');
    })->name('dashboard');

    // Admin routes
    Route::prefix('admin')->name('admin.')->middleware('role:admin')->group(function () {
        // Sistem Yöneticileri
        Route::resource('admins', AdminController::class)->except(['show']);
        // Institutions
        Route::prefix('institutions')->name('institutions.')->group(function () {
            Route::get('/', [InstitutionController::class, 'index'])->name('index');
            Route::get('/create', [InstitutionController::class, 'create'])->name('create');
            Route::post('/', [InstitutionController::class, 'store'])->name('store');
            Route::get('/{institution}', [InstitutionController::class, 'show'])->name('show');
            Route::get('/{institution}/edit', [InstitutionController::class, 'edit'])->name('edit');
            Route::put('/{institution}', [InstitutionController::class, 'update'])->name('update');
            Route::delete('/{institution}', [InstitutionController::class, 'destroy'])->name('destroy');

            // Kurum Öğrencileri
            Route::prefix('{institution}/students')->name('students.')->group(function () {
                Route::get('/', [InstitutionController::class, 'students'])->name('index');
            });

            // Kurum Çalışma Saatleri
            Route::prefix('{institution}/working-hours')->name('working-hours.')->group(function () {
                Route::get('/', [InstitutionWorkingHourController::class, 'index'])->name('index');
                Route::post('/days', [InstitutionWorkingHourController::class, 'storeDay'])->name('days.store');
                Route::put('/days/{day}', [InstitutionWorkingHourController::class, 'updateDay'])->name('days.update');
                Route::delete('/days/{day}', [InstitutionWorkingHourController::class, 'destroyDay'])->name('days.destroy');
                
                Route::post('/days/{day}/slots', [InstitutionWorkingHourController::class, 'storeSlots'])->name('days.slots.store');
                Route::put('/slots/{slot}', [InstitutionWorkingHourController::class, 'updateSlot'])->name('slots.update');
                Route::delete('/slots/{slot}', [InstitutionWorkingHourController::class, 'destroySlot'])->name('slots.destroy');
                Route::put('/days/{working_day}/slots', [InstitutionWorkingHourController::class, 'updateAllSlots'])->name('slots.update-all');
            });

            // Akademik Dönemler
            Route::prefix('{institution}/academic-periods')->name('academic-periods.')->group(function () {
                Route::get('/', [InstitutionAcademicPeriodController::class, 'index'])->name('index');
                Route::post('/', [InstitutionAcademicPeriodController::class, 'store'])->name('store');
                Route::put('/{academicPeriod}', [InstitutionAcademicPeriodController::class, 'update'])->name('update');
                Route::delete('/{academicPeriod}', [InstitutionAcademicPeriodController::class, 'destroy'])->name('destroy');
            });

            // Kurum Lisansları
            Route::prefix('{institution}/licenses')->name('licenses.')->group(function () {
                Route::get('/', [InstitutionLicenseController::class, 'index'])->name('index');
                Route::post('/', [InstitutionLicenseController::class, 'store'])->name('store');
                Route::put('/{license}', [InstitutionLicenseController::class, 'update'])->name('update');
                Route::delete('/{license}', [InstitutionLicenseController::class, 'destroy'])->name('destroy');
            });

            // Kurum Öğretmenleri
            Route::prefix('{institution}/teachers')->name('teachers.')->group(function () {
                Route::get('/', [InstitutionTeacherController::class, 'institutionTeachers'])->name('index');
                Route::post('/', [InstitutionTeacherController::class, 'addTeacherToInstitution'])->name('store');
                Route::put('/{connection}', [InstitutionTeacherController::class, 'updateConnection'])->name('update');
                Route::delete('/{connection}', [InstitutionTeacherController::class, 'removeConnection'])->name('destroy');
            });

            // Kurum özel günleri
            Route::prefix('{institution}/special-days')->name('special-days.')->group(function () {
                Route::get('/', [InstitutionSpecialDayController::class, 'index'])->name('index');
                Route::post('/', [InstitutionSpecialDayController::class, 'store'])->name('store');
                Route::put('/{specialDay}', [InstitutionSpecialDayController::class, 'update'])->name('update');
                Route::delete('/{specialDay}', [InstitutionSpecialDayController::class, 'destroy'])->name('destroy');
                Route::post('/import-holidays', [InstitutionSpecialDayController::class, 'importHolidays'])->name('import-holidays');
                Route::post('/bulk/destroy', [InstitutionSpecialDayController::class, 'bulkDestroy'])->name('bulk-destroy');
                Route::put('/bulk/toggle-active', [InstitutionSpecialDayController::class, 'bulkToggleActive'])->name('bulk-toggle-active');
                Route::put('/bulk/toggle-holiday', [InstitutionSpecialDayController::class, 'bulkToggleHoliday'])->name('bulk-toggle-holiday');
            });

            // Sınıf Yönetimi
            Route::prefix('{institution}/classrooms')->name('classrooms.')->group(function () {
                Route::get('/', [InstitutionClassroomController::class, 'index'])->name('index');
                Route::get('/create', [InstitutionClassroomController::class, 'create'])->name('create');
                Route::post('/', [InstitutionClassroomController::class, 'store'])->name('store');
                Route::get('/{classroom}', [InstitutionClassroomController::class, 'show'])->name('show');
                Route::get('/{classroom}/edit', [InstitutionClassroomController::class, 'edit'])->name('edit');
                Route::put('/{classroom}', [InstitutionClassroomController::class, 'update'])->name('update');
                Route::delete('/{classroom}', [InstitutionClassroomController::class, 'destroy'])->name('destroy');

                // Sınıf Öğrencileri
                Route::prefix('{classroom}/students')->name('students.')->group(function () {
                    Route::get('/', [InstitutionClassroomStudentController::class, 'index'])->name('index');
                    Route::post('/', [InstitutionClassroomStudentController::class, 'store'])->name('store');
                    Route::delete('/{student}', [InstitutionClassroomStudentController::class, 'destroy'])->name('destroy');
                });

                // Sınıf Ders Programı ve Müfredat
                Route::prefix('{classroom}/schedules')->name('schedules.')->group(function () {
                    // Ders Programı
                    Route::get('/', [InstitutionClassroomScheduleController::class, 'index'])->name('index');
                    Route::get('/create', [InstitutionClassroomScheduleController::class, 'create'])->name('create');
                    Route::post('/', [InstitutionClassroomScheduleController::class, 'store'])->name('store');
                    Route::get('/{schedule}', [InstitutionClassroomScheduleController::class, 'show'])->name('show');
                    Route::put('/{schedule}/update-status', [InstitutionClassroomScheduleController::class, 'updateStatus'])->name('update-status');
                    Route::delete('/{schedule}', [InstitutionClassroomScheduleController::class, 'destroy'])->name('destroy');
                    Route::delete('/{schedule}/curriculums-destroy', [InstitutionClassroomScheduleController::class, 'destroyCurriculums'])->name('destroyCurriculums');
                    // Ders Saatleri
                    Route::prefix('{schedule}/slots')->name('slots.')->group(function () {
                        Route::get('/', [InstitutionClassroomScheduleSlotController::class, 'index'])->name('index');
                        Route::post('/', [InstitutionClassroomScheduleSlotController::class, 'store'])->name('store');
                        Route::delete('/{slot}', [InstitutionClassroomScheduleSlotController::class, 'destroy'])->name('destroy');
                    });
                    // Müfredat
                    Route::prefix('{schedule}/curriculum')->name('curriculum.')->group(function () {
                        Route::get('/', [InstitutionClassroomCurriculumController::class, 'index'])->name('index');
                        Route::post('/', [InstitutionClassroomCurriculumController::class, 'store'])->name('store');
                        Route::put('/{curriculum}', [InstitutionClassroomCurriculumController::class, 'update'])->name('update');
                        Route::delete('/{curriculum}', [InstitutionClassroomCurriculumController::class, 'destroy'])->name('destroy');
                        Route::get('/export', [InstitutionClassroomCurriculumController::class, 'export'])->name('export');
                        Route::post('copy', [InstitutionClassroomCurriculumController::class, 'copyCurriculum'])->name('copy');
                    });

                   
                });

                // Sınıf Duyuruları
                Route::prefix('{classroom}/announcements')->name('announcements.')->group(function () {
                    Route::get('/', [InstitutionClassroomAnnouncementController::class, 'index'])->name('index');
                    Route::get('/create', [InstitutionClassroomAnnouncementController::class, 'create'])->name('create');
                    Route::post('/', [InstitutionClassroomAnnouncementController::class, 'store'])->name('store');
                    Route::get('/{announcement}', [InstitutionClassroomAnnouncementController::class, 'show'])->name('show');
                    Route::get('/{announcement}/edit', [InstitutionClassroomAnnouncementController::class, 'edit'])->name('edit');
                    Route::put('/{announcement}', [InstitutionClassroomAnnouncementController::class, 'update'])->name('update');
                    Route::delete('/{announcement}', [InstitutionClassroomAnnouncementController::class, 'destroy'])->name('destroy');
                    Route::delete('/attachments/{attachment}', [InstitutionClassroomAnnouncementController::class, 'deleteAttachment'])->name('delete-attachment');
                });

                // Sınıf ödevleri
                Route::prefix('{classroom}/homeworks')->name('homeworks.')->group(function () {
                    Route::get('/', [InstitutionClassroomHomeworkController::class, 'index'])->name('index');
                    Route::get('/create', [InstitutionClassroomHomeworkController::class, 'create'])->name('create');
                    Route::post('/', [InstitutionClassroomHomeworkController::class, 'store'])->name('store');
                    Route::get('/{homework}', [InstitutionClassroomHomeworkController::class, 'show'])->name('show');
                    Route::get('/{homework}/edit', [InstitutionClassroomHomeworkController::class, 'edit'])->name('edit');
                    Route::put('/{homework}', [InstitutionClassroomHomeworkController::class, 'update'])->name('update');
                    Route::delete('/{homework}', [InstitutionClassroomHomeworkController::class, 'destroy'])->name('destroy');
                    Route::delete('/{homework}/attachments/{attachment}', [InstitutionClassroomHomeworkController::class, 'deleteAttachment'])->name('delete-attachment');
                });
            });
        });

        // Students
        Route::resource('students', StudentController::class);
        
        // Teachers
        Route::resource('teachers', TeacherController::class);
        Route::prefix('teachers/{teacher}/institutions')->name('teachers.institutions.')->group(function () {
            Route::get('/', [InstitutionTeacherController::class, 'teacherInstitutions'])->name('index');
            Route::post('/', [InstitutionTeacherController::class, 'addInstitutionToTeacher'])->name('store');
            Route::put('/{connection}', [InstitutionTeacherController::class, 'updateConnection'])->name('update');
            Route::delete('/{connection}', [InstitutionTeacherController::class, 'removeConnection'])->name('destroy');
        });

        Route::prefix('teachers/{teacher}/students')->name('teachers.students.')->group(function () {
            Route::get('/', [TeacherController::class, 'students'])->name('index');
            Route::post('/', [TeacherController::class, 'storeStudent'])->name('store');
            Route::delete('/{student}', [TeacherController::class, 'removeStudent'])->name('destroy');
        });
        // Dersler
        Route::resource('lessons', LessonController::class)->except(['show']);
        Route::post('lessons/bulk-destroy', [LessonController::class, 'bulkDestroy'])->name('lessons.bulk-destroy');
        Route::post('lessons/bulk-toggle-active', [LessonController::class, 'bulkToggleActive'])->name('lessons.bulk-toggle-active');
        Route::get('lessons/list', [LessonController::class, 'list'])->name('lessons.list');
        // Topics
        Route::resource('topics', TopicController::class)->except(['show']);
        Route::post('topics/bulk-destroy', [TopicController::class, 'bulkDestroy'])->name('topics.bulk-destroy');
        Route::post('topics/bulk-toggle-active', [TopicController::class, 'bulkToggleActive'])->name('topics.bulk-toggle-active');
        Route::post('topics/reorder', [TopicController::class, 'reorder'])->name('topics.reorder');
        Route::get('topics/by-lesson', [TopicController::class, 'getByLesson'])->name('topics.by-lesson');
        Route::post('topics/list', [TopicController::class, 'list'])->name('topics.list');
        Route::get('topics/import', [TopicController::class, 'importForm'])->name('topics.import');
        Route::post('topics/import', [TopicController::class, 'import'])->name('topics.import.store');
        Route::post('topics/import/complete', [TopicController::class, 'completeImport'])->name('topics.import.complete');
        Route::get('topics/import/template', [TopicController::class, 'downloadTemplate'])->name('topics.import.template');
        Route::get('topics/export', [TopicController::class, 'export'])->name('topics.export');
        // Optical Papers
        Route::prefix('optical-papers')->name('optical-papers.')->group(function () {
            Route::get('/', [App\Http\Controllers\Admin\OpticalPaperController::class, 'index'])->name('index');
            Route::get('/create', [App\Http\Controllers\Admin\OpticalPaperController::class, 'create'])->name('create');
            Route::post('/prepare-store', [App\Http\Controllers\Admin\OpticalPaperController::class, 'prepareStore'])->name('prepare-store');
            Route::get('/match-lessons', [App\Http\Controllers\Admin\OpticalPaperController::class, 'matchLessons'])->name('match-lessons');
            Route::post('/finish', [App\Http\Controllers\Admin\OpticalPaperController::class, 'finish'])->name('finish');
            Route::get('/{opticalPaper}', [App\Http\Controllers\Admin\OpticalPaperController::class, 'show'])->name('show');
            Route::get('/{opticalPaper}/edit', [App\Http\Controllers\Admin\OpticalPaperController::class, 'edit'])->name('edit');
            Route::put('/{opticalPaper}', [App\Http\Controllers\Admin\OpticalPaperController::class, 'update'])->name('update');
            Route::delete('/{opticalPaper}', [App\Http\Controllers\Admin\OpticalPaperController::class, 'destroy'])->name('destroy');
        });

        // Test Route - FMT Parser
        Route::get('test-fmt-parser', function() {
            $fmtContent = Storage::get('tests/optic.fmt');
            $reader = new \App\Services\FmtReader($fmtContent);
            $details = $reader->getFmtDetails();
            
            return response()->json($details, 200, [], JSON_PRETTY_PRINT);
        });

    });
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    Route::get('/logs', [SystemController::class, 'logs'])->name('system.logs');
    Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('/notifications/mark-as-read', [NotificationController::class, 'markAsRead'])->name('notifications.markAsRead');
    Route::delete('/notifications/{id}', [NotificationController::class, 'destroy'])->name('notifications.destroy');
});

// Dosya indirme route'u
Route::get('download/{path}', [FileController::class, 'download'])
    ->where('path', '.*')
    ->middleware(['auth'])
    ->name('download.file');

require __DIR__.'/auth.php';
