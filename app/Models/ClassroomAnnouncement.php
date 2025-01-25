<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ClassroomAnnouncement extends Model
{
    protected $fillable = [
        'classroom_id',
        'created_by',
        'title',
        'content',
        'is_active'
    ];

    protected $casts = [
        'is_active' => 'boolean'
    ];

    // İlişkiler
    public function classroom(): BelongsTo
    {
        return $this->belongsTo(InstitutionClassroom::class, 'classroom_id');
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(ClassroomAnnouncementAttachment::class);
    }

    public function readers(): HasMany
    {
        return $this->hasMany(ClassroomAnnouncementReader::class);
    }

    // Yardımcı metodlar
    public function isReadBy(Student $student): bool
    {
        return $this->readers()->where('student_id', $student->id)->exists();
    }

    public function markAsReadBy(Student $student)
    {
        if (!$this->isReadBy($student)) {
            return $this->readers()->create([
                'student_id' => $student->id,
                'read_at' => now()
            ]);
        }
    }

    public function getReadCount(): int
    {
        return $this->readers()->count();
    }

    public function getUnreadCount(): int
    {
        return $this->classroom->students()->count() - $this->getReadCount();
    }
}
