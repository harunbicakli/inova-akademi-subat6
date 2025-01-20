<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class InstitutionClassroomCurriculum extends Model
{
    protected $table = 'institution_classroom_curriculums';

    protected $fillable = [
        'schedule_id',
        'week_number',
    ];

    protected $casts = [
        'week_number' => 'integer',
    ];

    public $appends = ['lesson_count', 'topic_count'];

    public function schedule(): BelongsTo
    {
        return $this->belongsTo(InstitutionClassroomSchedule::class, 'schedule_id');
    }

    public function topics(): HasMany
    {
        return $this->hasMany(InstitutionClassroomCurriculumTopic::class, 'curriculum_id');
    }
    public function getLessonCountAttribute()
    {
        return $this->topics()->count();
    }

    public function getTopicCountAttribute()
    {
        return $this->topics()->select('topic_ids')->get()->sum(function ($topic) {
            return count($topic->topic_ids);
        });
    }
} 