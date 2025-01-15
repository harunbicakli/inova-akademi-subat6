<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Lesson extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'code',
        'grade',
        'is_active'
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'grade' => 'array'
    ];

    /**
     * Get the topics for the lesson.
     */
    public function topics(): HasMany
    {
        return $this->hasMany(Topic::class)->orderBy('order');
    }

    /**
     * Get topics for a specific grade.
     */
    public function topicsForGrade(int $grade): HasMany
    {
        return $this->topics()->where('grade', $grade);
    }
}
