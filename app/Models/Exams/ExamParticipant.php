<?php

namespace App\Models\Exams;

use App\Models\Student;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExamParticipant extends Model
{
    protected $fillable = [
        'exam_id',
        'student_id',
        'net',
        'correct_answers',
        'wrong_answers',
        'empty_answers',
        'rankings',
        'general_rank',
        'school_rank',
        'class_rank'
    ];

    protected $casts = [
        'net' => 'decimal:2',
        'correct_answers' => 'integer',
        'wrong_answers' => 'integer',
        'empty_answers' => 'integer',
        'rankings' => 'json',
        'general_rank' => 'integer',
        'school_rank' => 'integer',
        'class_rank' => 'integer'
    ];

    public function exam(): BelongsTo
    {
        return $this->belongsTo(Exam::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function results(): HasMany
    {
        return $this->hasMany(ExamResult::class);
    }

    // Sıralama bilgilerini güncelle
    public function updateRankings(array $rankings)
    {
        $this->update([
            'rankings' => $rankings,
            'general_rank' => $rankings['general'] ?? null,
            'school_rank' => $rankings['school'] ?? null,
            'class_rank' => $rankings['class'] ?? null
        ]);
    }

    // Net hesaplama
    public function calculateNet()
    {
        // Örnek: 4 yanlış 1 doğruyu götürüyor
        $wrongPenalty = $this->wrong_answers * 0.25;
        $net = $this->correct_answers - $wrongPenalty;
        
        $this->update(['net' => $net]);
        
        return $net;
    }
}
