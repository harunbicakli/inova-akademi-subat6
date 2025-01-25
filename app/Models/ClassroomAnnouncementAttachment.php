<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class ClassroomAnnouncementAttachment extends Model
{
    protected $fillable = [
        'classroom_announcement_id',
        'type',
        'title',
        'path',
        'mime_type',
        'size'
    ];

    protected $appends = ['download_url'];

    // İlişkiler
    public function announcement(): BelongsTo
    {
        return $this->belongsTo(ClassroomAnnouncement::class, 'classroom_announcement_id');
    }

    // Yardımcı metodlar
    public function getUrl()
    {
        if ($this->type === 'link') {
            return $this->path;
        }

        return route('download.file', ['path' => $this->path]);
    }

    public function getDownloadUrlAttribute()
    {
        return $this->getUrl();
    }

    public function delete()
    {
        if (in_array($this->type, ['file', 'image'])) {
            Storage::delete($this->path);
        }

        return parent::delete();
    }
}
