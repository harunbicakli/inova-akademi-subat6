<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Casts\Attribute;

class Teacher extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'phone',
        'address',
        'branch',
        'capacity',
        'is_mentor',
        'is_active'
    ];

    protected $casts = [
        'branch' => 'array',
        'is_mentor' => 'boolean',
        'is_active' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    protected $appends = ['name', 'email'];

    // Accessors
    protected function name(): Attribute
    {
        return Attribute::make(
            get: fn () => $this->user->name
        );
    }

    protected function email(): Attribute
    {
        return Attribute::make(
            get: fn () => $this->user->email
        );
    }

    /**
     * Get the user that owns the teacher.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the lessons for the teacher.
     */
    public function lessons()
    {
        return Lesson::whereIn('id', $this->branch ?? []);
    }

    /**
     * Get the institutions for the teacher.
     */
    public function institutions(): BelongsToMany
    {
        return $this->belongsToMany(Institution::class, 'institution_teachers')
            ->withPivot('is_active', 'notes')
            ->withTimestamps();
    }

    public function institutionTeachers(): HasMany
    {
        return $this->hasMany(InstitutionTeacher::class);
    }

    public function students(): BelongsToMany
    {
        return $this->belongsToMany(Student::class, 'student_mentor_teachers')
            ->withTimestamps();
    }

    public function mentorStudents(): BelongsToMany
    {
        return $this->belongsToMany(Student::class, 'student_mentor_teachers')
            ->withTimestamps();
    }
} 