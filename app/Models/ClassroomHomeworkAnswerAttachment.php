<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class ClassroomHomeworkAnswerAttachment extends Model
{
    protected $table = 'classroom_homework_answer_attachments';

    protected $fillable = [
        'classroom_homework_answer_id',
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
    public function answer(): BelongsTo
    {
        return $this->belongsTo(ClassroomHomeworkAnswer::class, 'classroom_homework_answer_id');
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
