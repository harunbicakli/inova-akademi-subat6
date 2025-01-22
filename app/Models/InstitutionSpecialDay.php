<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InstitutionSpecialDay extends Model
{
    protected $fillable = [
        'institution_id',
        'title',
        'description',
        'date',
        'is_holiday',
        'is_active',
        'source',
        'google_calendar_event_id',
        'metadata'
    ];

    protected $casts = [
        'date' => 'date',
        'is_holiday' => 'boolean',
        'is_active' => 'boolean',
        'metadata' => 'array'
    ];

    // Kaynak tipleri için sabitler
    const SOURCE_MANUAL = 'manual';
    const SOURCE_GOOGLE_CALENDAR = 'google_calendar';

    /**
     * Kuruma ait ilişki
     */
    public function institution(): BelongsTo
    {
        return $this->belongsTo(Institution::class);
    }

    /**
     * Google Calendar'dan alınan bir gün mü?
     */
    public function isGoogleCalendarEvent(): bool
    {
        return $this->source === self::SOURCE_GOOGLE_CALENDAR;
    }

    /**
     * Manuel eklenen bir gün mü?
     */
    public function isManualEvent(): bool
    {
        return $this->source === self::SOURCE_MANUAL;
    }

    /**
     * Geçmiş bir tarih mi?
     */
    public function isPastDate(): bool
    { 
        return $this->date->isPast();
    }

    /**
     * Gelecek bir tarih mi?
     */
    public function isFutureDate(): bool
    {
        return $this->date->isFuture();
    }

    /**
     * Bugün mü?
     */
    public function isToday(): bool
    {
        return $this->date->isToday();
    }
} 