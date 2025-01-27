<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class InstitutionClassroom extends Model
{
    protected $fillable = [
        'institution_id',
        'teacher_id',
        'name',
        'code',
        'description',
        'capacity',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'capacity' => 'integer',
    ];

    // İlişkiler
    public function institution(): BelongsTo
    {
        return $this->belongsTo(Institution::class);
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Teacher::class, 'teacher_id');
    }

    public function students(): BelongsToMany
    {
        return $this->belongsToMany(Student::class, 'classroom_students', 'classroom_id', 'student_id')
            ->withTimestamps();
    }

    public function schedules(): HasMany
    {
        return $this->hasMany(InstitutionClassroomSchedule::class, 'classroom_id');
    }

    public function announcements(): HasMany
    {
        return $this->hasMany(ClassroomAnnouncement::class, 'classroom_id');
    }

    public function activeSchedule()
    {
        return $this->schedules()->where('is_active', true)->with(['academicPeriod', 'slots.lesson', 'slots.teacher', 'slots.daySlot'])->first();
    }

    public function activeScheduleCurriculums()
    {
        $schedule = $this->activeSchedule();
        if($schedule){
            return $schedule->getCurriculumCalendar();
        }
        return [];
    }

    // Ödevler ilişkisi
    public function homeworks(): HasMany
    {
        return $this->hasMany(ClassroomHomework::class, 'classroom_id');
    }

    // Aktif ödevler
    public function activeHomeworks(): HasMany
    {
        return $this->homeworks()->where('is_active', true);
    }
}
