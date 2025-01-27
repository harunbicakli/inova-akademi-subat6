<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /**
     * Get user's notifications
     */
    public function notifications()
    {
        return $this->hasMany(Notification::class);
    }

    // Role constants
    const ROLE_ADMIN = 'admin';
    const ROLE_INSTITUTION_MANAGER = 'institution_manager';
    const ROLE_TEACHER = 'teacher';
    const ROLE_STUDENT = 'student';

    // Relationships
    public function institution()
    {
        return $this->hasOne(Institution::class);
    }

    public function teacher()
    {
        return $this->hasOne(Teacher::class);
    }

    public function student()
    {
        return $this->hasOne(Student::class);
    }

    // Role check methods
    public function isAdmin(): bool
    {
        return $this->role === self::ROLE_ADMIN;
    }

    public function isInstitutionManager(): bool
    {
        return $this->role === self::ROLE_INSTITUTION_MANAGER;
    }

    public function isTeacher(): bool
    {
        return $this->role === self::ROLE_TEACHER;
    }

    public function isStudent(): bool
    {
        return $this->role === self::ROLE_STUDENT;
    }

    // Get role specific data
    public function getRoleData()
    {
        return match ($this->role) {
            self::ROLE_INSTITUTION_MANAGER => $this->institution,
            self::ROLE_TEACHER => $this->teacher,
            self::ROLE_STUDENT => $this->student,
            default => null,
        };
    }
    public static function role($role)
    {
        return self::where('role', $role);
    }

    public function hasRole($role)
    {
        return $this->role === $role;
    }
}
