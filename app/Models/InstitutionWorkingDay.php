<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class InstitutionWorkingDay extends Model
{
    use HasFactory;

    protected $fillable = [
        'institution_id',
        'day_of_week',
        'start_time',
        'end_time',
        'is_active',
    ];

    protected $casts = [
        'start_time' => 'datetime:H:i',
        'end_time' => 'datetime:H:i',
        'is_active' => 'boolean',
        'day_of_week' => 'integer',
    ];

    // Gün adlarını almak için
    public static $days = [
        1 => 'Pazartesi',
        2 => 'Salı',
        3 => 'Çarşamba',
        4 => 'Perşembe',
        5 => 'Cuma',
        6 => 'Cumartesi',
        7 => 'Pazar',
    ];

    public $appends = ['day_name', 'name'];

    // İlişkiler
    public function institution()
    {
        return $this->belongsTo(Institution::class);
    }

    public function slots()
    {
        return $this->hasMany(InstitutionDaySlot::class);
    }
    public function lessonSlots()
    {
        return $this->hasMany(InstitutionDaySlot::class)->where('type', 'lesson');
    }
    public function breakSlots()
    {
        return $this->hasMany(InstitutionDaySlot::class)->where('type', 'break');
    }

    // Accessor
    public function getDayNameAttribute()
    {
        return self::$days[$this->day_of_week] ?? null;
    }
    public function getNameAttribute()
    {
        return self::$days[$this->day_of_week] ?? null;
    }

}
