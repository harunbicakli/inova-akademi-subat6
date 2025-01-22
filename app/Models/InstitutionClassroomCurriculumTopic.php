<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InstitutionClassroomCurriculumTopic extends Model
{
    protected $table = 'institution_classroom_curriculum_topics';
    protected $fillable = [
        'curriculum_id',
        'lesson_id',
        'topic_ids',
    ];

    protected $casts = [
        'topic_ids' => 'array',
    ];
    public $appends = ['topics'];
    public function curriculum(): BelongsTo
    {
        return $this->belongsTo(InstitutionClassroomCurriculum::class, 'curriculum_id');
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }

    public function topics()
    {
        if (!$this->topic_ids) {
            return collect([]);
        }
        return Topic::whereIn('id', $this->topic_ids)->get();
    }

    public function getTopicsAttribute()
    {
        return $this->topics();
    }
} 
