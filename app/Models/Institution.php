<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use App\Models\Exams\AnswerKey;
use App\Models\Exams\ExamSchema;
use App\Models\Exams\Exam;
use App\Models\Exams\BatchExam;

class Institution extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'institution_code',
        'name',
        'email',
        'phone',
        'address',
        'tax_number',
        'tax_office',
        'website',
        'is_active'
    ];

    protected $casts = [
        'is_active' => 'boolean'
    ];

    // İlişkiler
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function students(): HasMany
    {
        return $this->hasMany(Student::class);
    }

    public function licenses(): HasMany
    {
        return $this->hasMany(InstitutionLicense::class);
    }

    // Aktif lisansı getirir
    public function activeLicense()
    {
        return $this->licenses()->where('is_active', true)->first();
    }

    // Kurumun geçerli bir lisansı olup olmadığını kontrol eder
    public function hasValidLicense(): bool
    {
        $license = $this->activeLicense();
        return $license ? $license->isValid() : false;
    }

    /**
     * Get the teachers for the institution.
     */
    public function teachers(): BelongsToMany
    {
        return $this->belongsToMany(Teacher::class, 'institution_teachers')
            ->withPivot('is_active', 'notes')
            ->withTimestamps();
    }

    /**
     * Get the teacher relationships for the institution.
     */
    public function institutionTeachers(): HasMany
    {
        return $this->hasMany(InstitutionTeacher::class);
    }

    public function workingDays(): HasMany
    {
        return $this->hasMany(InstitutionWorkingDay::class);
    }

    public function academicPeriods(): HasMany
    {
        return $this->hasMany(InstitutionAcademicPeriod::class);
    }

    /**
     * Kuruma ait özel günler
     */
    public function specialDays(): HasMany
    {
        return $this->hasMany(InstitutionSpecialDay::class, 'institution_id');
    }

    public function classrooms(): HasMany
    {
        return $this->hasMany(InstitutionClassroom::class);
    }

    public function classroomSchedules(): HasMany
    {
        return $this->hasMany(InstitutionClassroomSchedule::class);
    }

    /**
     * Kuruma ait müfredat kaydı olan ders programlarını getirir
     * 
     * @return \Illuminate\Support\Collection
     */
    public function getScheduleCurriculumsForCopy()
    {
        // Önce kurumun tüm sınıflarını al
        $classroomIds = $this->classrooms()->pluck('id');
        $i = 0;
        // Bu sınıflara ait schedule'ları al
        return InstitutionClassroomSchedule::whereIn('classroom_id', $classroomIds)
            ->with(['classroom'])
            ->whereHas('curriculums') // Sadece müfredat kaydı olan schedule'ları getir
            ->get()
            ->map(function ($schedule) use (&$i) {
                $i++;
                return [
                    'id' => $schedule->id,
                    'name' => sprintf(
                        '%s sınıfına ait %s dönemine ait %s numaralı %s ders programına ait müfredat',
                        $schedule->classroom->name,
                        $schedule->academic_period->name,
                        $i,
                        $schedule->is_active ? 'aktif' : 'pasif'
                    ),
                ];
            });
    }

    public function getCalendarEvents()
    {
        return $this->specialDays()->orderBy('date', 'asc')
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
                    'event_type' => 'special_day',
                    'description' => $day->description,
                    'is_active' => $day->is_active,
                    'is_holiday' => $day->is_holiday,
                    'source' => $day->source
                ]
            ];
        });
    }
    public function answerKeys(): HasMany
    {
        return $this->hasMany(AnswerKey::class);
    }

    public function opticalPapers(): HasMany
    {
        return $this->hasMany(OpticalPaper::class);
    }

    public function exams(): HasMany
    {
        return $this->hasMany(Exam::class);
    }

    public function batchExams(): BelongsToMany
    {
        return $this->belongsToMany(BatchExam::class, 'batch_exam_institutions')
            ->withTimestamps();
    }
    public function availableOpticalPapers()
    {
        return OpticalPaper::where('institution_id', $this->id)->orWhere('is_public', true);
    }
} 
