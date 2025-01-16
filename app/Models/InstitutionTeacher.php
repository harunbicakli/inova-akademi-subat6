<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InstitutionTeacher extends Model
{
    protected $table = 'institution_teachers';

    protected $fillable = [
        'institution_id',
        'teacher_id',
        'is_active',
        'notes'
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    public function institution(): BelongsTo
    {
        return $this->belongsTo(Institution::class);
    } 

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Teacher::class);
    }
} 