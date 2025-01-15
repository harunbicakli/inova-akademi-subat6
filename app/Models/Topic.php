<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Topic extends Model
{
    use HasFactory;

    protected $fillable = [
        'lesson_id',
        'name',
        'code',
        'order',
        'grade',
        'is_active'
    ];

    protected $casts = [
        'order' => 'integer',
        'grade' => 'integer',
        'is_active' => 'boolean'
    ];

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }

    // Yeni bir konu eklendiğinde otomatik sıra numarası atar
    public static function boot()
    {
        parent::boot();

        static::creating(function ($topic) {
            if (!$topic->order) {
                $maxOrder = static::where('lesson_id', $topic->lesson_id)
                    ->where('grade', $topic->grade)
                    ->max('order');
                $topic->order = ($maxOrder ?? 0) + 1;
            }
        });
    }

    // Sıralamayı günceller
    public static function reorder(int $lessonId, int $grade, array $topicIds)
    {
        foreach ($topicIds as $order => $id) {
            static::where('id', $id)
                ->where('lesson_id', $lessonId)
                ->where('grade', $grade)
                ->update(['order' => $order + 1]);
        }
    }
}
