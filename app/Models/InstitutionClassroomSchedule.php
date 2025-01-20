<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Carbon\Carbon;

class InstitutionClassroomSchedule extends Model
{
    protected $fillable = [
        'institution_id',
        'classroom_id',
        'academic_period_id',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];
    public $appends = ['slots', 'academic_period'];
    public function institution(): BelongsTo
    {
        return $this->belongsTo(Institution::class);
    }

    public function classroom(): BelongsTo
    {
        return $this->belongsTo(InstitutionClassroom::class, 'classroom_id');
    }

    public function academicPeriod(): BelongsTo
    {
        return $this->belongsTo(InstitutionAcademicPeriod::class, 'academic_period_id');
    }
    public function getAcademicPeriodAttribute()
    {
        return $this->academicPeriod()->first();
    }

    public function getSlotsAttribute()
    {
        return $this->slots()->get();
    }

    public function slots(): HasMany
    {
        return $this->hasMany(InstitutionClassroomScheduleSlot::class, 'schedule_id');
    }

    public function curriculums(): HasMany
    {
        return $this->hasMany(InstitutionClassroomCurriculum::class, 'schedule_id');
    }

    /**
     * Akademik dönemin başlangıç ve bitiş tarihlerine göre haftalık listeyi döndürür
     * 
     * @return array
     */
    public function getWeeks(): array
    {
        $startDate = $this->academicPeriod->start_date;
        $endDate = $this->academicPeriod->end_date;
        
        $weeks = [];
        $currentWeek = 1;
        $currentDate = Carbon::parse($startDate);
        
        while ($currentDate->lte($endDate)) {
            $weekStart = $currentDate->copy()->startOfWeek();
            $weekEnd = $currentDate->copy()->endOfWeek();
            
            if ($weekEnd->gt($endDate)) {
                $weekEnd = $endDate;
            }
            
            $weeks[] = [
                'week_number' => $currentWeek,
                'start_date' => $weekStart->format('Y-m-d'),
                'end_date' => $weekEnd->format('Y-m-d'),
                'formatted' => sprintf(
                    '%d. Hafta %s-%s',
                    $currentWeek,
                    $weekStart->format('d.m.Y'),
                    $weekEnd->format('d.m.Y')
                )
            ];
            
            $currentDate->addWeek();
            $currentWeek++;
        }
        
        return $weeks;
    }

    /**
     * Slots içindeki benzersiz dersleri döndürür
     * 
     * @return array
     */
    public function getUniqueSlotLessons(): array
    {
        return $this->slots()
            ->select('lesson_id')
            ->distinct()
            ->with('lesson:id,name,code,grade')
            ->get()
            ->pluck('lesson')
            ->toArray();
    }
} 