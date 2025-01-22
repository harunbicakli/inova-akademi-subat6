<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Carbon\Carbon;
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

    public $appends = ['lesson_count', 'topic_count', 'week_name', 'week_start', 'week_end'];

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
    public function getWeekStartAttribute()
    {
        $weeks = $this->schedule->getWeeks();
        $currentWeek = collect($weeks)->firstWhere('week_number', $this->week_number);
        return Carbon::parse($currentWeek['start_date'])->startOfDay()->format('Y-m-d\TH:i:s.u\Z');
    }
    public function getWeekEndAttribute()
    {
        $weeks = $this->schedule->getWeeks();
        $currentWeek = collect($weeks)->firstWhere('week_number', $this->week_number);
        return Carbon::parse($currentWeek['end_date'])->endOfDay()->format('Y-m-d\TH:i:s.u\Z');
    }
    public function getWeekNameAttribute()
    {
        $weeks = $this->schedule->getWeeks();
        $currentWeek = collect($weeks)->firstWhere('week_number', $this->week_number);

        if (!$currentWeek) {
            return sprintf('%d. Hafta', $this->week_number);
        }

        return sprintf(
            '%d. Hafta (%s - %s)',
            $this->week_number,
            $currentWeek['start_date'],
            $currentWeek['end_date']
        );
    }
} 