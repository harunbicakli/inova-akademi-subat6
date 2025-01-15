<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\Admin\InstitutionController;
use App\Http\Controllers\Admin\InstitutionLicenseController;
use App\Http\Controllers\Admin\TeacherController;
use App\Http\Controllers\Admin\LessonController;
use App\Http\Controllers\Admin\TopicController;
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
        
        // Institution Licenses
        Route::prefix('institutions/{institution}/licenses')->name('institutions.licenses.')->group(function () {
            Route::get('/', [InstitutionLicenseController::class, 'index'])->name('index');
            Route::post('/', [InstitutionLicenseController::class, 'store'])->name('store');
            Route::put('/{license}', [InstitutionLicenseController::class, 'update'])->name('update');
            Route::delete('/{license}', [InstitutionLicenseController::class, 'destroy'])->name('destroy');
        });

        // Teachers
        Route::resource('teachers', TeacherController::class);

        // Dersler
        Route::resource('lessons', LessonController::class);
        Route::post('lessons/bulk-destroy', [LessonController::class, 'bulkDestroy'])->name('lessons.bulk-destroy');
        Route::post('lessons/bulk-toggle-active', [LessonController::class, 'bulkToggleActive'])->name('lessons.bulk-toggle-active');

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
