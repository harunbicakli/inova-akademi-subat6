<?php

namespace App\Models\Exams;

use App\Models\Lesson;
use App\Models\Topic;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AnswerKeyDetail extends Model
{
    protected $fillable = [
        'answer_key_id',
        'lesson_id',
        'topic_id',
        'question_number',
        'book_number',
        'answer'
    ];

    protected $casts = [
        'question_number' => 'integer'
    ];

    public function answerKey(): BelongsTo
    {
        return $this->belongsTo(AnswerKey::class);
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }

    public function topic(): BelongsTo
    {
        return $this->belongsTo(Topic::class);
    }
} 