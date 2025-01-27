<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ClassroomHomework extends Model
{
    protected $table = 'classroom_homeworks';

    protected $fillable = [
        'classroom_id',
        'lesson_id',
        'created_by',
        'title',
        'content',
        'due_date',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'due_date' => 'datetime',
    ];

    // İlişkiler
    public function classroom(): BelongsTo
    {
        return $this->belongsTo(InstitutionClassroom::class, 'classroom_id');
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(ClassroomHomeworkAttachment::class, 'classroom_homework_id');
    }

    public function answers(): HasMany
    {
        return $this->hasMany(ClassroomHomeworkAnswer::class, 'classroom_homework_id');
    }
}
