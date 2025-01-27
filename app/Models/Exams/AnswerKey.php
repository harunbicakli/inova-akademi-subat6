<?php

namespace App\Models\Exams;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Collection;
use App\Models\Institution;

class AnswerKey extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name',
        'description',
        'exam_schema_id',
        'institution_id',
        'is_active'
    ];

    protected $casts = [
        'is_active' => 'boolean'
    ];

    public function details(): HasMany
    {
        return $this->hasMany(AnswerKeyDetail::class);
    }

    public function schema(): BelongsTo
    {
        return $this->belongsTo(ExamSchema::class, 'exam_schema_id');
    }

    public function institution(): BelongsTo
    {
        return $this->belongsTo(Institution::class);
    }
} 