<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ClassroomHomeworkAnswer extends Model
{
    protected $table = 'classroom_homework_answers';

    protected $fillable = [
        'classroom_homework_id',
        'student_id',
        'content',
        'submitted_at',
        'point',
        'feedback',
    ];

    protected $casts = [
        'submitted_at' => 'datetime',
        'point' => 'decimal:2',
    ];

    // Point sınırlamaları
    const MIN_POINT = 0;
    const MAX_POINT = 100;

    // İlişkiler
    public function homework(): BelongsTo
    {
        return $this->belongsTo(ClassroomHomework::class, 'classroom_homework_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(ClassroomHomeworkAnswerAttachment::class, 'classroom_homework_answer_id');
    }

    // Point setter - 0-100 arası sınırlama
    public function setPointAttribute($value)
    {
        $this->attributes['point'] = max(self::MIN_POINT, min(self::MAX_POINT, $value));
    }
}
