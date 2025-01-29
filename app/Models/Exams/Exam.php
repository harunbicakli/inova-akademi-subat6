<?php

namespace App\Models\Exams;

use App\Models\Institution;
use App\Models\Student;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\Exams\ExamSchema;
class Exam extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name',
        'description',
        'exam_schema_id',
        'answer_key_id',
        'batch_exam_id',
        'type',
        'institution_id',
        'student_id',
        'exam_date',
        'exam_preview',
        'is_active'
    ];

    protected $casts = [
        'exam_preview' => 'json',
        'exam_date' => 'datetime',
        'is_active' => 'boolean'
    ];

    public function schema(): BelongsTo
    {
        return $this->belongsTo(ExamSchema::class, 'exam_schema_id');
    }

    public function answerKey(): BelongsTo
    {
        return $this->belongsTo(AnswerKey::class);
    }

    public function batchExam(): BelongsTo
    {
        return $this->belongsTo(BatchExam::class);
    }

    public function institution(): BelongsTo
    {
        return $this->belongsTo(Institution::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function participants(): HasMany
    {
        return $this->hasMany(ExamParticipant::class);
    }

    public function results(): HasMany
    {
        return $this->hasMany(ExamResult::class);
    }
    public function examSchema(): BelongsTo
    {
        return $this->belongsTo(ExamSchema::class);
    }
}
