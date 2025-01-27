<?php

namespace App\Models\Exams;

use App\Models\Lesson;
use Illuminate\Database\Eloquent\Model;

class ExamSchemaDetail extends Model
{
    protected $fillable = [
        'exam_schema_id',
        'lesson_id',
        'question_count'
    ];

    protected $casts = [
        'question_count' => 'integer'
    ];

    public function schema()
    {
        return $this->belongsTo(ExamSchema::class, 'exam_schema_id');
    }

    public function lesson()
    {
        return $this->belongsTo(Lesson::class);
    }
}
