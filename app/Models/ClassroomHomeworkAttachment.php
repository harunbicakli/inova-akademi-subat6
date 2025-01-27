<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class ClassroomHomeworkAttachment extends Model
{
    protected $table = 'classroom_homework_attachments';

    protected $fillable = [
        'classroom_homework_id',
        'type',
        'title',
        'path',
        'mime_type',
        'size',
    ];

    protected $casts = [
        'size' => 'integer',
    ];

    // Type enum değerleri
    const TYPE_FILE = 'file';
    const TYPE_IMAGE = 'image';
    const TYPE_LINK = 'link';

    // İlişkiler
    public function homework(): BelongsTo
    {
        return $this->belongsTo(ClassroomHomework::class, 'classroom_homework_id');
    }

    // URL getter
    public function getUrl()
    {
        if ($this->type === self::TYPE_LINK) {
            return $this->path;
        }

        return route('download.file', ['path' => $this->path]);
    }
}
