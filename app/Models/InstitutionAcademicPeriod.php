<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Builder;

class InstitutionAcademicPeriod extends Model
{
    protected $fillable = [
        'institution_id',
        'name',
        'start_date',
        'end_date',
        'is_active'
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'is_active' => 'boolean'
    ];

    /**
     * Dönemin ait olduğu kurum
     */
    public function institution(): BelongsTo
    {
        return $this->belongsTo(Institution::class);
    }

    /**
     * Scope a query to only include active academic periods.
     */
    public function scopeActive(Builder $query): void
    {
        $query->where('is_active', true);
    }

    public $appends = ['name'];

    public function getNameAttribute()
    {
        // 1 Ocak 2025 - 31 Aralık 2025
        $months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
        $startMonth = $months[$this->start_date->format('m') - 1];
        $endMonth = $months[$this->end_date->format('m') - 1];
        return $this->start_date->format('d') . " " . $startMonth ." ".$this->start_date->format('Y'). ' - ' . $this->end_date->format('d') . " " . $endMonth ." ".$this->end_date->format('Y');
    }
    public function schedules()
    {
        return $this->hasMany(InstitutionClassroomSchedule::class, 'academic_period_id');
    }
} 
