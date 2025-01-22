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
     * @param string|null $filter 'with_curriculum' sadece müfredatı olan haftaları, 'without_curriculum' sadece müfredatı olmayan haftaları getirir
     * @return array
     */
    public function getWeeks(?string $filter = null): array
    {
        $startDate = $this->academicPeriod->start_date;
        $endDate = $this->academicPeriod->end_date;
        
        $weeks = [];
        $currentWeek = 1;
        $currentDate = Carbon::parse($startDate);
        
        // Mevcut müfredat kayıtlarının hafta numaralarını al
        $existingWeeks = $this->curriculums()
            ->pluck('week_number')
            ->toArray();
        
        while ($currentDate->lte($endDate)) {
            $weekStart = $currentDate->copy()->startOfWeek();
            $weekEnd = $currentDate->copy()->endOfWeek();
            
            if ($weekEnd->gt($endDate)) {
                $weekEnd = $endDate;
            }
            
            $hasRecord = in_array($currentWeek, $existingWeeks);
            $shouldAdd = match($filter) {
                'with_curriculum' => $hasRecord,
                'without_curriculum' => !$hasRecord,
                default => true
            };
            
            if ($shouldAdd) {
                $weeks[] = [
                    'week_number' => $currentWeek,
                    'start_date' => $weekStart->format('d.m.Y'),
                    'end_date' => $weekEnd->format('d.m.Y'),
                    'formatted' => sprintf(
                        '%d. Hafta (%s - %s)',
                        $currentWeek,
                        $weekStart->format('d.m.Y'),
                        $weekEnd->format('d.m.Y')
                    ),
                    'has_curriculum' => $hasRecord
                ];
            }
            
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
    public function getCurriculumCalendar()
    {
        // Renk paleti - Material Design renkleri
        $colors = [
            ['background' => '#FF4D4D', 'text' => '#FFFFFF'], // Canlı kırmızı
            ['background' => '#4CAF50', 'text' => '#FFFFFF'], // Canlı yeşil
            ['background' => '#2196F3', 'text' => '#FFFFFF'], // Canlı mavi
            ['background' => '#FF9800', 'text' => '#FFFFFF'], // Canlı turuncu
            ['background' => '#9C27B0', 'text' => '#FFFFFF'], // Canlı mor
            ['background' => '#00BCD4', 'text' => '#FFFFFF'], // Canlı turkuaz
            ['background' => '#E91E63', 'text' => '#FFFFFF'], // Canlı pembe
            ['background' => '#8BC34A', 'text' => '#FFFFFF'], // Canlı lime
            ['background' => '#3F51B5', 'text' => '#FFFFFF'], // Canlı indigo
            ['background' => '#FFC107', 'text' => '#000000'], // Canlı amber
            ['background' => '#795548', 'text' => '#FFFFFF'], // Kahverengi
            ['background' => '#607D8B', 'text' => '#FFFFFF'], // Mavi gri
            ['background' => '#009688', 'text' => '#FFFFFF'], // Teal
            ['background' => '#673AB7', 'text' => '#FFFFFF'], // Deep Purple
            ['background' => '#F44336', 'text' => '#FFFFFF']  // Red
        ];

        // Benzersiz ders ID'lerini topla
        $lessonIds = collect();
        $curriculums = $this->curriculums()->with(['topics.lesson'])->orderBy('week_number')->get();
        
        foreach ($curriculums as $curriculum) {
            foreach ($curriculum->topics as $topic) {
                if (!$lessonIds->contains($topic->lesson->id)) {
                    $lessonIds->push($topic->lesson->id);
                }
            }
        }

        // Ders ID'lerine renk ata
        $lessonColors = [];
        foreach ($lessonIds as $index => $id) {
            $lessonColors[$id] = $colors[$index % count($colors)];
        }

        // Müfredat eventlerini oluştur
        $curriculumEvents = $curriculums->flatMap(function ($curriculum) use ($lessonColors) {
            // Hafta başlangıç ve bitiş tarihlerini ayarla
            $weekStart = Carbon::parse($curriculum->week_start)->startOfDay();
            
            // Bitiş tarihini bir sonraki günün başlangıcı olarak ayarla
            $weekEnd = Carbon::parse($curriculum->week_end)
                ->addDay() // Bir gün ekle
                ->startOfDay(); // Günün başlangıcına ayarla

            return $curriculum->topics->map(function ($topic) use ($curriculum, $lessonColors, $weekStart, $weekEnd) {
                return [
                    'id' => "{$curriculum->id}-{$topic->id}",
                    'title' => $topic->lesson->name,
                    'start' => $weekStart->format('Y-m-d'),
                    'end' => $weekEnd->format('Y-m-d'),
                    'allDay' => true,
                    'backgroundColor' => $lessonColors[$topic->lesson->id]['background'],
                    'textColor' => $lessonColors[$topic->lesson->id]['text'],
                    'borderColor' => $lessonColors[$topic->lesson->id]['background'],
                    'extendedProps' => [
                        'event_type' => 'curriculum',
                        'curriculum' => $curriculum,
                        'topic' => $topic,
                        'weekName' => $curriculum->week_name,
                        'lessonName' => $topic->lesson->name,
                        'topics' => $topic->topics,
                        'color' => $lessonColors[$topic->lesson->id]
                    ]
                ];
            });
        });

        // Özel günleri al
        $specialEvents = $this->institution->getCalendarEvents();

        // İki koleksiyonu birleştir
        return $curriculumEvents->concat($specialEvents);
    }
} 