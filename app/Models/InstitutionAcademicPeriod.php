<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InstitutionAcademicPeriod extends Model
{
    protected $fillable = [
        'institution_id',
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
} 