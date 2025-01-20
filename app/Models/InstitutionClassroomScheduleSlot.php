<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InstitutionClassroomScheduleSlot extends Model
{
    protected $fillable = [
        'schedule_id',
        'day_slot_id',
        'lesson_id',
        'teacher_id',
    ];

    public function schedule(): BelongsTo
    {
        return $this->belongsTo(InstitutionClassroomSchedule::class, 'schedule_id');
    }

    public function daySlot(): BelongsTo
    {
        return $this->belongsTo(InstitutionDaySlot::class, 'day_slot_id');
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Teacher::class);
    }
} 