<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OpticalPaperArea extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'optical_paper_id',
        'lesson_id',
        'y_start',
        'y_end',
        'x_start',
        'x_end',
        'x_length',
        'y_length',
        'total_length',
        'level',
        'position',
        'allowed_chars',
        'format',
        'name',
        'order'
    ];

    protected $casts = [
        'y_start' => 'integer',
        'y_end' => 'integer',
        'x_start' => 'integer',
        'x_end' => 'integer',
        'x_length' => 'integer',
        'y_length' => 'integer',
        'total_length' => 'integer',
        'order' => 'integer'
    ];

    // İlişkiler
    public function opticalPaper(): BelongsTo
    {
        return $this->belongsTo(OpticalPaper::class);
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }

    // Yardımcı metodlar
    public function calculateLengths(): void
    {
        $this->x_length = $this->x_end - $this->x_start + 1;
        $this->y_length = $this->y_end - $this->y_start + 1;
        $this->total_length = $this->level === 'D' ? $this->x_length : 1;
    }
}
