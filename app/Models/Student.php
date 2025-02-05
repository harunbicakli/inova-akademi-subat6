<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Casts\Attribute;
use App\Models\Exams\ExamParticipant;

class Student extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'student_number',
        'institution_id',
        'phone',
        'address',
        'identity_number',
        'grade',
        'is_active'
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'grade' => 'integer'
    ];

    // İlişkiler
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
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
    public function institution(): BelongsTo
    {
        return $this->belongsTo(Institution::class);
    }

    public function mentorTeachers(): BelongsToMany
    {
        return $this->belongsToMany(Teacher::class, 'student_mentor_teachers')
            ->withTimestamps();
    }

    public function classroom(): BelongsToMany
    {
        return $this->belongsToMany(InstitutionClassroom::class, 'classroom_students', 'student_id', 'classroom_id')
            ->withTimestamps();
    }

    // Kurumundaki müsait mentör öğretmenleri getiren metod
    public function getAvailableMentorTeachers()
    {
        if (!$this->institution) {
            return collect();
        }

        return $this->institution->teachers()
            ->where('is_mentor', true)
            ->whereRaw('(SELECT COUNT(*) FROM student_mentor_teachers WHERE teacher_id = teachers.id) < teachers.capacity')
            ->get();
    }

    /**
     * Öğrencinin sınav katılımlarını döndürür
     */
    public function examParticipants()
    {
        return $this->hasMany(ExamParticipant::class);
    }
} 
