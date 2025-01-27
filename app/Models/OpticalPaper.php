<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class OpticalPaper extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'original_name',
        'path',
        'paper_details',
        'institution_id',
        'created_by',
        'is_active',
        'is_public'
    ];

    protected $casts = [
        'paper_details' => 'array',
        'is_active' => 'boolean',
        'is_public' => 'boolean'
    ];

    // İlişkiler
    public function institution(): BelongsTo
    {
        return $this->belongsTo(Institution::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function areas(): HasMany
    {
        return $this->hasMany(OpticalPaperArea::class);
    }
}
