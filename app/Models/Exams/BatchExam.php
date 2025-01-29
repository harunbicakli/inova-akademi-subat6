<?php

namespace App\Models\Exams;

use App\Models\Institution;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class BatchExam extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name',
        'description',
        'answer_key_id',
        'exam_schema_id',
        'exam_date',
        'exam_preview',
        'is_active'
    ];

    protected $casts = [
        'exam_preview' => 'json',
        'exam_date' => 'datetime',
        'is_active' => 'boolean'
    ];

    public function answerKey(): BelongsTo
    {
        return $this->belongsTo(AnswerKey::class);
    }

    public function examSchema(): BelongsTo
    {
        return $this->belongsTo(ExamSchema::class);
    }

    public function institutions(): BelongsToMany
    {
        return $this->belongsToMany(Institution::class, 'batch_exam_institutions')
            ->withTimestamps();
    }

    public function exams(): HasMany
    {
        return $this->hasMany(Exam::class);
    }
}
