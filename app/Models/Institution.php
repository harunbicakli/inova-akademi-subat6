<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Institution extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'name',
        'email',
        'phone',
        'address',
        'tax_number',
        'tax_office',
        'website',
        'is_active'
    ];

    protected $casts = [
        'is_active' => 'boolean'
    ];

    // İlişkiler
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function students(): HasMany
    {
        return $this->hasMany(Student::class);
    }

    public function licenses(): HasMany
    {
        return $this->hasMany(InstitutionLicense::class);
    }

    // Aktif lisansı getirir
    public function activeLicense()
    {
        return $this->licenses()->where('is_active', true)->first();
    }

    // Kurumun geçerli bir lisansı olup olmadığını kontrol eder
    public function hasValidLicense(): bool
    {
        $license = $this->activeLicense();
        return $license ? $license->isValid() : false;
    }

    /**
     * Get the teachers for the institution.
     */
    public function teachers(): BelongsToMany
    {
        return $this->belongsToMany(Teacher::class, 'institution_teachers')
            ->withPivot('is_active', 'notes')
            ->withTimestamps();
    }

    /**
     * Get the teacher relationships for the institution.
     */
    public function institutionTeachers(): HasMany
    {
        return $this->hasMany(InstitutionTeacher::class);
    }

    public function workingDays(): HasMany
    {
        return $this->hasMany(InstitutionWorkingDay::class);
    }

    public function academicPeriods(): HasMany
    {
        return $this->hasMany(InstitutionAcademicPeriod::class);
    }

    /**
     * Kuruma ait özel günler
     */
    public function specialDays(): HasMany
    {
        return $this->hasMany(InstitutionSpecialDay::class);
    }

    public function classrooms(): HasMany
    {
        return $this->hasMany(InstitutionClassroom::class);
    }

    public function classroomSchedules(): HasMany
    {
        return $this->hasMany(InstitutionClassroomSchedule::class);
    }
} 