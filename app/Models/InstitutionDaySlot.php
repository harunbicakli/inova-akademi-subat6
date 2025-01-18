<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class InstitutionDaySlot extends Model
{
    use HasFactory;

    protected $fillable = [
        'institution_working_day_id',
        'start_time',
        'end_time',
        'type',
        'name',
        'is_active',
    ];

    protected $casts = [
        'start_time' => 'datetime:H:i',
        'end_time' => 'datetime:H:i',
        'is_active' => 'boolean',
    ];

    // Slot tipleri
    public static $types = [
        'lesson' => 'Ders',
        'break' => 'Teneffüs',
    ];

    // İlişkiler
    public function workingDay()
    {
        return $this->belongsTo(InstitutionWorkingDay::class, 'institution_working_day_id');
    }

    // Accessor
    public function getTypeNameAttribute()
    {
        return self::$types[$this->type] ?? null;
    }

    // Slot süresini dakika cinsinden hesapla
    public function getDurationAttribute()
    {
        $start = \Carbon\Carbon::parse($this->start_time);
        $end = \Carbon\Carbon::parse($this->end_time);
        return $end->diffInMinutes($start);
    }
}
