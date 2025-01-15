<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InstitutionLicense extends Model
{
    protected $fillable = [
        'institution_id',
        'start_date',
        'end_date',
        'is_active',
        'notes'
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'is_active' => 'boolean'
    ];

    public function institution(): BelongsTo
    {
        return $this->belongsTo(Institution::class);
    }

    // Lisansın geçerli olup olmadığını kontrol eder
    public function isValid(): bool
    {
        return $this->is_active && 
               $this->start_date->isPast() && 
               $this->end_date->isFuture();
    }

    // Lisansın süresinin dolmasına kaç gün kaldığını hesaplar
    public function daysUntilExpiration(): int
    {
        return now()->diffInDays($this->end_date, false);
    }
} 