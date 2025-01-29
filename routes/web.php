<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\Admin\TeacherController;
use App\Http\Controllers\Admin\LessonController;
use App\Http\Controllers\Admin\TopicController;
use App\Http\Controllers\Admin\InstitutionTeacherController;
use App\Http\Controllers\Admin\StudentController;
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
use App\Http\Controllers\Admin\Exams\AnswerKeyController;
use App\Http\Controllers\Admin\HomeController;
use App\Http\Controllers\Admin\Exams\BatchExamController;
use App\Http\Controllers\Admin\Exams\ExamParticipantController;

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
    Route::prefix('admin')->name('admin.')->middleware('role:admin')->namespace('App\Http\Controllers\Admin')->group(function () {
        // Sistem Yöneticileri
        Route::resource('admins', AdminController::class)->except(['show']);
        // Institutions
        Route::prefix('institutions')->name('institutions.')->namespace('Institution')->group(function () {
            Route::get('/', 'HomeController@index')->name('index');
            Route::get('/create', 'HomeController@create')->name('create');
            Route::post('/', 'HomeController@store')->name('store');
            Route::get('/{institution}', 'HomeController@show')->name('show');
            Route::get('/{institution}/edit', 'HomeController@edit')->name('edit');
            Route::put('/{institution}', 'HomeController@update')->name('update');
            Route::delete('/{institution}', 'HomeController@destroy')->name('destroy');
            // Kurum Öğrencileri
            Route::prefix('{institution}/students')->name('students.')->group(function () {
                Route::get('/', 'HomeController@students')->name('index');
            });
            // Kurum Çalışma Saatleri
            Route::prefix('{institution}/working-hours')->name('working-hours.')->group(function () {
                Route::get('/', 'WorkingHourController@index')->name('index');
                Route::post('/days', 'WorkingHourController@storeDay')->name('days.store');
                Route::put('/days/{day}', 'WorkingHourController@updateDay')->name('days.update');
                Route::delete('/days/{day}', 'WorkingHourController@destroyDay')->name('days.destroy');

                Route::post('/days/{day}/slots', 'WorkingHourController@storeSlots')->name('days.slots.store');
                Route::put('/slots/{slot}', 'WorkingHourController@updateSlot')->name('slots.update');
                Route::delete('/slots/{slot}', 'WorkingHourController@destroySlot')->name('slots.destroy');
                Route::put('/days/{working_day}/slots', 'WorkingHourController@updateAllSlots')->name('slots.update-all');
            });

            // Akademik Dönemler
            Route::prefix('{institution}/academic-periods')->name('academic-periods.')->group(function () {
                Route::get('/', 'AcademicPeriodController@index')->name('index');
                Route::post('/', 'AcademicPeriodController@store')->name('store');
                Route::put('/{academicPeriod}', 'AcademicPeriodController@update')->name('update');
                Route::delete('/{academicPeriod}', 'AcademicPeriodController@destroy')->name('destroy');
            });

            // Kurum Lisansları
            Route::prefix('{institution}/licenses')->name('licenses.')->group(function () {
                Route::get('/', 'LicenseController@index')->name('index');
                Route::post('/', 'LicenseController@store')->name('store');
                Route::put('/{license}', 'LicenseController@update')->name('update');
                Route::delete('/{license}', 'LicenseController@destroy')->name('destroy');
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
                Route::get('/', 'SpecialDayController@index')->name('index');
                Route::post('/', 'SpecialDayController@store')->name('store');
                Route::put('/{specialDay}', 'SpecialDayController@update')->name('update');
                Route::delete('/{specialDay}', 'SpecialDayController@destroy')->name('destroy');
                Route::post('/import-holidays', 'SpecialDayController@importHolidays')->name('import-holidays');
                Route::post('/bulk/destroy', 'SpecialDayController@bulkDestroy')->name('bulk-destroy');
                Route::put('/bulk/toggle-active', 'SpecialDayController@bulkToggleActive')->name('bulk-toggle-active');
                Route::put('/bulk/toggle-holiday', 'SpecialDayController@bulkToggleHoliday')->name('bulk-toggle-holiday');
            });

            // Sınıf Yönetimi
            Route::prefix('{institution}/classrooms')->name('classrooms.')->namespace('Classroom')->group(function () {
                Route::get('/', 'HomeController@index')->name('index');
                Route::get('/create', 'HomeController@create')->name('create');
                Route::post('/', 'HomeController@store')->name('store');
                Route::get('/{classroom}', 'HomeController@show')->name('show');
                Route::get('/{classroom}/edit', 'HomeController@edit')->name('edit');
                Route::put('/{classroom}', 'HomeController@update')->name('update');
                Route::delete('/{classroom}', 'HomeController@destroy')->name('destroy');

                // Sınıf Öğrencileri
                Route::prefix('{classroom}/students')->name('students.')->group(function () {
                    Route::get('/', 'StudentController@index')->name('index');
                    Route::post('/', 'StudentController@store')->name('store');
                    Route::delete('/{student}', 'StudentController@destroy')->name('destroy');
                });

                // Sınıf Ders Programı ve Müfredat
                Route::prefix('{classroom}/schedules')->name('schedules.')->group(function () {
                    // Ders Programı
                    Route::get('/', 'ScheduleController@index')->name('index');
                    Route::get('/create', 'ScheduleController@create')->name('create');
                    Route::post('/', 'ScheduleController@store')->name('store');
                    Route::get('/{schedule}', 'ScheduleController@show')->name('show');
                    Route::put('/{schedule}/update-status', 'ScheduleController@updateStatus')->name('update-status');
                    Route::delete('/{schedule}', 'ScheduleController@destroy')->name('destroy');
                    Route::delete('/{schedule}/curriculums-destroy', 'ScheduleController@destroyCurriculums')->name('destroyCurriculums');
                    // Ders Saatleri
                    Route::prefix('{schedule}/slots')->name('slots.')->group(function () {
                        Route::get('/', 'SlotController@index')->name('index');
                        Route::post('/', 'SlotController@store')->name('store');
                        Route::delete('/{slot}', 'SlotController@destroy')->name('destroy');
                    });
                    // Müfredat
                    Route::prefix('{schedule}/curriculum')->name('curriculum.')->group(function () {
                        Route::get('/', 'CurriculumController@index')->name('index');
                        Route::post('/', 'CurriculumController@store')->name('store');
                        Route::put('/{curriculum}', 'CurriculumController@update')->name('update');
                        Route::delete('/{curriculum}', 'CurriculumController@destroy')->name('destroy');
                        Route::get('/export', 'CurriculumController@export')->name('export');
                        Route::post('copy', 'CurriculumController@copyCurriculum')->name('copy');
                    });


                });

                // Sınıf Duyuruları
                Route::prefix('{classroom}/announcements')->name('announcements.')->group(function () {
                    Route::get('/', 'AnnouncementController@index')->name('index');
                    Route::get('/create', 'AnnouncementController@create')->name('create');
                    Route::post('/', 'AnnouncementController@store')->name('store');
                    Route::get('/{announcement}', 'AnnouncementController@show')->name('show');
                    Route::get('/{announcement}/edit', 'AnnouncementController@edit')->name('edit');
                    Route::put('/{announcement}', 'AnnouncementController@update')->name('update');
                    Route::delete('/{announcement}', 'AnnouncementController@destroy')->name('destroy');
                    Route::delete('/attachments/{attachment}', 'AnnouncementController@deleteAttachment')->name('delete-attachment');
                });

                // Sınıf ödevleri
                Route::prefix('{classroom}/homeworks')->name('homeworks.')->group(function () {
                    Route::get('/', 'HomeworkController@index')->name('index');
                    Route::get('/create', 'HomeworkController@create')->name('create');
                    Route::post('/', 'HomeworkController@store')->name('store');
                    Route::get('/{homework}', 'HomeworkController@show')->name('show');
                    Route::get('/{homework}/edit', 'HomeworkController@edit')->name('edit');
                    Route::put('/{homework}', 'HomeworkController@update')->name('update');
                    Route::delete('/{homework}', 'HomeworkController@destroy')->name('destroy');
                    Route::delete('/{homework}/attachments/{attachment}', 'HomeworkController@deleteAttachment')->name('delete-attachment');
                });
            });

            // Optik Formlar
            Route::prefix('{institution}/optical-papers')->name('optical-papers.')->group(function () {
                Route::get('/', 'OpticalPaperController@index')->name('index');
                Route::get('/create', 'OpticalPaperController@create')->name('create');
                Route::post('/prepare-store', 'OpticalPaperController@prepareStore')->name('prepare-store');
                Route::get('/match-lessons', 'OpticalPaperController@matchLessons')->name('match-lessons');
                Route::post('/finish', 'OpticalPaperController@finish')->name('finish');
                Route::get('/{opticalPaper}', 'OpticalPaperController@show')->name('show');
                Route::get('/{opticalPaper}/edit', 'OpticalPaperController@edit')->name('edit');
                Route::put('/{opticalPaper}', 'OpticalPaperController@update')->name('update');
                Route::delete('/{opticalPaper}', 'OpticalPaperController@destroy')->name('destroy');
            });
            // Exams
            Route::prefix('{institution}/exams')->name('exams.')->namespace('Exams')->group(function () {
                // Exams Routes
                Route::get('/', 'ExamController@index')->name('index');
                Route::get('/create', 'ExamController@create')->name('create');
                Route::post('/', 'ExamController@store')->name('store');
                Route::get('/{exam}/show', 'ExamController@show')->name('show');
                Route::get('/{exam}/edit', 'ExamController@edit')->name('edit');
                Route::put('/{exam}', 'ExamController@update')->name('update');
                Route::delete('/{exam}', 'ExamController@destroy')->name('destroy');
                Route::prefix('{exam}/import')->name('import.')->group(function () {
                    Route::get('excel', 'ExamController@importExcel')->name('excel');
                    Route::get('excel/template', 'ExamController@downloadExcelTemplate')->name('excel.template');
                    Route::post('excel', 'ExamController@importExcelStore')->name('excel.import.prepare');
                    Route::get('excel/complete', 'ExamController@completeImportPage')->name('excel.import.preview');
                    Route::post('excel/complete', 'ExamController@completeImport')->name('excel.import.complete');
                    Route::get('fmt', 'ExamFmtController@importFmt')->name('fmt');
                    Route::post('fmt', 'ExamFmtController@importFmtStore')->name('fmt.import.prepare');
                    Route::get('fmt/complete', 'ExamFmtController@completeImportPage')->name('fmt.import.preview');
                    Route::post('fmt/complete', 'ExamFmtController@completeImport')->name('fmt.import.complete');
                });
                Route::prefix('{exam}/export')->name('export.')->group(function () {
                    Route::get('excel', 'ExamController@exportExcel')->name('excel');
                    Route::get('pdf', 'ExamController@exportPdf')->name('pdf');
                });
                // Exam Participants Routes
                Route::prefix('{exam}/participants')->name('participants.')->group(function () {
                    Route::get('/', 'ExamParticipantController@index')->name('index');
                    Route::post('/', 'ExamParticipantController@store')->name('store');
                    Route::get('/create', 'ExamParticipantController@create')->name('create');
                    Route::get('/{participant}/show', 'ExamParticipantController@show')->name('show');
                    Route::get('/{participant}/edit', 'ExamParticipantController@edit')->name('edit');
                    Route::put('/{participant}', 'ExamParticipantController@update')->name('update');
                    Route::delete('/{participant}', 'ExamParticipantController@destroy')->name('destroy');
                    Route::post('/bulk-destroy', 'ExamParticipantController@bulkDestroy')->name('bulk-destroy');
                });

                // Answer Keys Routes
                Route::prefix('answer-keys')->name('answer-keys.')->group(function () {
                    Route::get('/preview-import',  'AnswerKeyController@checkImportSession')->name('check-import');
                    Route::post('/preview-import',  'AnswerKeyController@previewImport')->name('preview-import');
                    Route::get('/',  'AnswerKeyController@index')->name('index');
                    Route::get('/create',  'AnswerKeyController@create')->name('create');
                    Route::post('/',  'AnswerKeyController@store')->name('store');
                    Route::get('/{answerKey}',  'AnswerKeyController@show')->name('show');
                    Route::get('/{answerKey}/edit',  'AnswerKeyController@edit')->name('edit');
                    Route::put('/{answerKey}',  'AnswerKeyController@update')->name('update');
                    Route::delete('/{answerKey}',  'AnswerKeyController@destroy')->name('destroy');
                    Route::get('/{answerKey}/export',  'AnswerKeyController@export')->name('export');
                    Route::post('/download-template',  'AnswerKeyController@downloadTemplate')->name('download-template');
                    // Lesson specific routes
                    Route::prefix('{answerKey}/lesson/{lesson}')->name('lesson.')->group(function () {
                        Route::get('/',  'AnswerKeyController@lessonAnswers')->name('answers');
                        Route::put('/',  'AnswerKeyController@updateLessonAnswers')->name('update');
                    });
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
        // Batch Exams
        Route::prefix('batch-exams')->name('batch-exams.')->namespace("BatchExams")->group(function () {
            Route::prefix('exams')->name('exams.')->group(function () {
                Route::resource('schemas', 'SchemaController')->except(['show']);
            });

            Route::get('/', 'BatchExamController@index')->name('index');
            Route::get('/create', 'BatchExamController@create')->name('create');
            Route::post('/',  'BatchExamController@store')->name('store');
            Route::get('/{batchExam}', 'BatchExamController@show')->name('show');
            Route::get('/{batchExam}/edit', 'BatchExamController@edit')->name('edit');
            Route::put('/{batchExam}', 'BatchExamController@update')->name('update');
            Route::delete('/{batchExam}', 'BatchExamController@destroy')->name('destroy');

        });
        Route::get('documentation', [HomeController::class, 'index'])->name('documentation.index');
        Route::get('documentation/{path}', [HomeController::class, 'show'])->name('documentation.show')->where('path', '.*');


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
