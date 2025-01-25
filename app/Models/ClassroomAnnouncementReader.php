<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ClassroomAnnouncementReader extends Model
{
    protected $fillable = [
        'classroom_announcement_id',
        'student_id',
        'read_at'
    ];

    protected $casts = [
        'read_at' => 'datetime'
    ];

    // İlişkiler
    public function announcement(): BelongsTo
    {
        return $this->belongsTo(ClassroomAnnouncement::class, 'classroom_announcement_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
