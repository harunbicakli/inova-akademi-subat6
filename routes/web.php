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
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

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
        // Institutions
        Route::resource('institutions', InstitutionController::class);
        Route::prefix('institutions/{institution}/students')->name('institutions.students.')->group(function () {
            Route::get('/', [InstitutionController::class, 'students'])->name('index');
        });
         // Kurum Çalışma Saatleri
         Route::prefix('institutions/{institution}/working-hours')->name('institutions.working-hours.')->group(function () {
            Route::get('/', [InstitutionWorkingHourController::class, 'index'])->name('index');
            Route::post('/days', [InstitutionWorkingHourController::class, 'storeDay'])->name('days.store');
            Route::put('/days/{day}', [InstitutionWorkingHourController::class, 'updateDay'])->name('days.update');
            Route::delete('/days/{day}', [InstitutionWorkingHourController::class, 'destroyDay'])->name('days.destroy');
            
            Route::post('/days/{day}/slots', [InstitutionWorkingHourController::class, 'storeSlots'])->name('days.slots.store');
            Route::put('/slots/{slot}', [InstitutionWorkingHourController::class, 'updateSlot'])->name('slots.update');
            Route::delete('/slots/{slot}', [InstitutionWorkingHourController::class, 'destroySlot'])->name('slots.destroy');
            Route::put('/days/{working_day}/slots', [InstitutionWorkingHourController::class, 'updateAllSlots'])->name('slots.update-all');
        });
        Route::put('/institutions/{institution}/working-hours/slots/{slot}', [InstitutionWorkingHourController::class, 'updateSlot'])->name('institutions-working-hours-slots-update');

        // Students
        Route::resource('students', StudentController::class);
        // Institution Licenses
        Route::prefix('institutions/{institution}/licenses')->name('institutions.licenses.')->group(function () {
            Route::get('/', [InstitutionLicenseController::class, 'index'])->name('index');
            Route::post('/', [InstitutionLicenseController::class, 'store'])->name('store');
            Route::put('/{license}', [InstitutionLicenseController::class, 'update'])->name('update');
            Route::delete('/{license}', [InstitutionLicenseController::class, 'destroy'])->name('destroy');
        });
        // Institution Teachers
        Route::prefix('institutions/{institution}/teachers')->name('institutions.teachers.')->group(function () {
            Route::get('/', [InstitutionTeacherController::class, 'institutionTeachers'])->name('index');
            Route::post('/', [InstitutionTeacherController::class, 'addTeacherToInstitution'])->name('store');
            Route::put('/{connection}', [InstitutionTeacherController::class, 'updateConnection'])->name('update');
            Route::delete('/{connection}', [InstitutionTeacherController::class, 'removeConnection'])->name('destroy');
        });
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
        Route::get('topics/import', [TopicController::class, 'importForm'])->name('topics.import');
        Route::post('topics/import', [TopicController::class, 'import'])->name('topics.import.store');
        Route::post('topics/import/complete', [TopicController::class, 'completeImport'])->name('topics.import.complete');
        Route::get('topics/import/template', [TopicController::class, 'downloadTemplate'])->name('topics.import.template');
        Route::get('topics/export', [TopicController::class, 'export'])->name('topics.export');

       
    });
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::middleware(['auth'])->group(function () {
    Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('/notifications/mark-as-read', [NotificationController::class, 'markAsRead'])->name('notifications.markAsRead');
    Route::delete('/notifications/{id}', [NotificationController::class, 'destroy'])->name('notifications.destroy');
});



require __DIR__.'/auth.php';
